import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import OpenAI from "openai";
import { z } from "zod";
import { queueLength, runInModelQueue } from "./modelQueue";

// The model client and the one function that calls it (with retries, the
// priority queue and the thinking-off fallback). Server-side only: the API key
// never reaches the browser. Used by app/api/ai/route.ts and the benchmark
// scripts.

export const client = new OpenAI({
  baseURL: process.env.AI_BASE_URL || "http://localhost:11434/v1",
  apiKey: process.env.AI_API_KEY || "ollama", // Ollama ignores it, but the SDK requires one
});
export const MODEL = process.env.AI_MODEL || "gemma4:12b";
// Attempts per step before giving up. Generate gets more because its format
// rules (see exerciseProblem) reject more outputs.
export const MAX_ATTEMPTS_GENERATE = 3;
export const MAX_ATTEMPTS_CHECK = 2;

// Thinking control, sent as the OpenAI `reasoning_effort` parameter, separately
// per step. A value is sent only when one is set; an empty string sends nothing.
// - Generate: defaults to "none" (thinking off) for speed.
// - Check: unset by default, so the model's own default applies (thinking on
//   for gemma4), which avoids wrong verdicts and invented rules.
export const REASONING_EFFORT_GENERATE =
  process.env.AI_REASONING_EFFORT_GENERATE ?? "none";
export const REASONING_EFFORT_CHECK =
  process.env.AI_REASONING_EFFORT_CHECK ?? "";
// Explain-only checks (wrong fill answers, already graded by the answer key).
// Defaults to the check setting. Thinking off here is being measured (phase-4
// review); the default stays unchanged until the results are reviewed.
export const REASONING_EFFORT_EXPLAIN =
  process.env.AI_REASONING_EFFORT_EXPLAIN ?? REASONING_EFFORT_CHECK;

// Cap on generated tokens (thinking included) for the check call. With thinking
// on, the model sometimes gets stuck re-checking its own answer and thinks until
// the context is full (Ollama's default context is 4096 tokens), returning no
// answer after ~2 minutes. Successful checks have used up to ~1,900 tokens; the
// cap stops a runaway early and keeps prompt + output inside 4096.
export const CHECK_MAX_TOKENS = Number(process.env.AI_CHECK_MAX_TOKENS) || 2500;

export class ModelOutputError extends Error {}

// Raw outputs of rejected attempts are appended here (one JSON object per
// line) so failures can be studied after the fact. Git-ignored.
const FAILURE_LOG = path.join(process.cwd(), ".debug", "ai-failures.jsonl");

async function saveFailure(entry: object) {
  try {
    await mkdir(path.dirname(FAILURE_LOG), { recursive: true });
    await appendFile(FAILURE_LOG, JSON.stringify(entry) + "\n");
  } catch (err) {
    console.error("[api/ai] could not write failure log:", err);
  }
}

export async function callModel<T>(
  system: string,
  user: string,
  schemaName: string,
  jsonSchema: object,
  validator: z.ZodType<T>,
  temperature: number,
  reasoningEffort: string,
  options: {
    maxAttempts: number;
    maxTokens?: number;
    /** Queue priority (PRIORITY in lib/modelQueue.ts). */
    priority: number;
    /** The request's signal: a call for a closed page is dropped or stopped. */
    signal?: AbortSignal;
  },
  extraCheck?: (data: T) => string | null,
): Promise<{ data: T; fallback: boolean }> {
  const { maxAttempts, maxTokens, priority, signal } = options;
  let lastError = "";
  let effort = reasoningEffort;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const waiting = queueLength();
    const {
      result: call,
      waitedMs,
      preempted,
    } = await runInModelQueue(
      priority,
      async (callSignal) => {
        const t0 = Date.now();
        const c = await client.chat.completions.create(
          {
            model: MODEL,
            temperature,
            ...(effort && {
              reasoning_effort: effort as OpenAI.ReasoningEffort,
            }),
            ...(maxTokens && { max_tokens: maxTokens }),
            messages: [
              { role: "system", content: system },
              { role: "user", content: user },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: schemaName,
                schema: jsonSchema as Record<string, unknown>,
                strict: true,
              },
            },
          },
          { signal: callSignal },
        );
        return { completion: c, modelMs: Date.now() - t0 };
      },
      signal,
    );
    const { completion, modelMs } = call;
    console.info(
      `[api/ai] ${schemaName}: attempt ${attempt}: queued ${waitedMs} ms (${waiting} call(s) waiting${preempted ? `, stopped ${preempted}x for a write` : ""}), model ${modelMs} ms, ${completion.usage?.completion_tokens ?? "?"} tokens, finish ${completion.choices[0]?.finish_reason ?? "?"}`,
    );

    const choice = completion.choices[0];
    const raw = choice?.message?.content ?? "";
    // Ollama returns the model's thinking in a non-standard "reasoning" field.
    const reasoning =
      (choice?.message as { reasoning?: string } | undefined)?.reasoning ?? "";

    const reject = async (reason: string) => {
      lastError = reason;
      const diagnostics = {
        schema: schemaName,
        attempt,
        maxAttempts,
        reasoningEffort: effort || "(model default)",
        reason,
        ms: modelMs,
        queuedMs: waitedMs,
        finishReason: choice?.finish_reason ?? null,
        promptTokens: completion.usage?.prompt_tokens ?? null,
        completionTokens: completion.usage?.completion_tokens ?? null,
        reasoningChars: reasoning.length,
        outputChars: raw.length,
      };
      console.warn(
        `[api/ai] ${schemaName}: attempt ${attempt}/${maxAttempts} rejected:`,
        JSON.stringify({ ...diagnostics, outputTail: raw.slice(-300) }),
      );
      await saveFailure({
        time: new Date().toISOString(),
        model: MODEL,
        ...diagnostics,
        user,
        raw,
        reasoning,
      });
    };

    // Cut off by the token limit (usually thinking that never ended). At
    // temperature 0 an identical retry repeats the same output, so retry with
    // thinking off instead.
    if (choice?.finish_reason === "length") {
      await reject(
        "Output was cut off by the token limit before the answer was complete.",
      );
      if (effort !== "none") {
        effort = "none";
        console.warn(`[api/ai] ${schemaName}: retrying with thinking off`);
      }
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      await reject("Model did not return valid JSON.");
      continue;
    }
    const result = validator.safeParse(parsed);
    if (!result.success) {
      await reject(
        `Model JSON failed validation: ${z.prettifyError(result.error)}`,
      );
      continue;
    }
    const problem = extraCheck?.(result.data);
    if (problem) {
      await reject(problem);
      continue;
    }
    // fallback: thinking was switched off after a cut-off attempt
    return { data: result.data, fallback: effort !== reasoningEffort };
  }
  throw new ModelOutputError(lastError);
}
