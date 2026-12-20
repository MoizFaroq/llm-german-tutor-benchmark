// One model call at a time, most urgent first.
//
// There is one GPU and one model, so calls run one after another anyway. A
// queue in the app decides the order: writing a question the learner may be
// waiting for goes first, then checking answers, then refilling the question
// stock.
//
// Preemption: a call stops a running call of lower priority, which is put
// back in the queue to start again from the beginning. A write stops a check
// or a refill (otherwise a write could wait ~20 s for a check with thinking on,
// measured in phase 4); a check stops a refill, because the learner waits for
// the check before moving on (phase-4 review). Writes are never stopped. The
// cost is the work the stopped call had done; writes are rare (most questions
// come from the stock) and a refill batch takes ~6 s.
//
// Within a priority, first come, first served. (The review fixes briefly ran
// checks newest first; that was dropped when the learner started waiting for
// each check, because checks no longer pile up.)
//
// Module-level state, kept on globalThis so a hot reload in development keeps
// one queue. Fine for one Node server process (the dev server or `next start`).
// A serverless deployment would need the queue next to the model instead.

export const PRIORITY = {
  /** Writing questions: the learner may be waiting. Never stopped. */
  write: 0,
  /** Checking answers: the learner waits for it. Stopped by a write. */
  check: 1,
  /** Topping up the stock of pre-written questions. Stopped by a write or a check. */
  refill: 2,
} as const;

export class QueueAbortedError extends Error {
  constructor() {
    super("The request was cancelled before the model was free.");
  }
}

/** Reason passed to the abort signal of a call stopped by a more urgent one. */
class PreemptedError extends Error {}

interface Running {
  priority: number;
  controller: AbortController;
}

interface Waiter extends Running {
  seq: number;
  start: () => void;
}

interface QueueState {
  /** The call that has the model, or null if it is free. */
  running: Running | null;
  seq: number;
  waiting: Waiter[];
  preemptions: number;
}
const q: QueueState = ((globalThis as { __modelQueue2?: QueueState }).__modelQueue2 ??= {
  running: null,
  seq: 0,
  waiting: [],
  preemptions: 0,
});

/** Give the model to the most urgent waiting call, or mark it free. */
function release() {
  q.waiting.sort((a, b) => a.priority - b.priority || a.seq - b.seq);
  const next = q.waiting.shift() ?? null;
  q.running = next && { priority: next.priority, controller: next.controller };
  next?.start();
}

/** Wait for the model. seq keeps a re-queued call's place among equals. */
async function acquire(priority: number, seq: number, controller: AbortController, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) throw new QueueAbortedError();
  if (!q.running) {
    q.running = { priority, controller };
    return;
  }
  // Stop a less urgent running call; writes are never stopped.
  if (q.running.priority > priority && q.running.priority !== PRIORITY.write && !q.running.controller.signal.aborted) {
    q.preemptions++;
    q.running.controller.abort(new PreemptedError());
  }
  await new Promise<void>((resolve, reject) => {
    const waiter: Waiter = {
      priority,
      controller,
      seq,
      start: () => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      },
    };
    const onAbort = () => {
      const i = q.waiting.indexOf(waiter);
      if (i >= 0) q.waiting.splice(i, 1);
      reject(new QueueAbortedError());
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    q.waiting.push(waiter);
  });
}

/**
 * Run fn when the model is free and no more urgent call is waiting. fn gets a
 * signal to pass to the model call: it fires if the request is cancelled or the
 * call is stopped for a write (then fn runs again later, from the start).
 * Returns fn's result, the total time spent waiting, and how often the call was
 * stopped. If the request's signal aborts while waiting, QueueAbortedError is
 * thrown.
 */
export async function runInModelQueue<T>(
  priority: number,
  fn: (signal: AbortSignal) => Promise<T>,
  signal?: AbortSignal,
): Promise<{ result: T; waitedMs: number; preempted: number }> {
  const seq = q.seq++;
  let waitedMs = 0;
  let preempted = 0;
  for (;;) {
    const controller = new AbortController();
    const queuedAt = Date.now();
    await acquire(priority, seq, controller, signal);
    waitedMs += Date.now() - queuedAt;
    try {
      const combined = signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
      return { result: await fn(combined), waitedMs, preempted };
    } catch (err) {
      if (controller.signal.reason instanceof PreemptedError && !signal?.aborted) {
        preempted++;
        console.info(`[queue] a priority-${priority} call was stopped for a more urgent one; it will start again`);
        continue; // `finally` hands the model on first
      }
      throw err;
    } finally {
      release();
    }
  }
}

/** Calls waiting right now, for logging. */
export function queueLength(): number {
  return q.waiting.length;
}

/** Calls stopped for a more urgent one since the server started, for logging. */
export function preemptionCount(): number {
  return q.preemptions;
}
