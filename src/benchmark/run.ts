// Benchmark v3, step 2: check every selected sentence with the app's check
// (docs/method.md). Same prompt, schema, model, thinking setting,
// token cap and thinking-off retry as app/api/ai/route.ts; the only addition is
// the one-line "free" item type, because a learner's own sentence has no
// exercise. One sentence per request, as the app checks one answer at a time.
//
//   node ... src/benchmark/run.ts <selection.json> <out-dir> <runs>
// Writes <out-dir>/run-<n>.json after every item; a re-start skips finished
// items. Needs Ollama with only gemma4:12b loaded; nothing else on the GPU.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  CHECK_MAX_TOKENS,
  MAX_ATTEMPTS_CHECK,
  MODEL,
  REASONING_EFFORT_CHECK,
  callModel,
} from "../lib/aiClient";
import {
  AiCheckResponseSchema,
  CHECK_INSTRUCTIONS,
  applyCapitalGuardText,
  buildCheckSystem,
  checkJsonSchema,
} from "../lib/checkPrompt";
import { PRIORITY } from "../lib/modelQueue";
import type { Item } from "./lib";

export const FREE_LINE = `- "free" sentences: the learner wrote this German sentence on their own, with no exercise. Judge whether it is correct German.`;

/** The app's check system prompt with the "free" line added before the other item types. */
export function freeSentenceSystem(): string {
  const system = buildCheckSystem(true, false);
  if (!system.includes(CHECK_INSTRUCTIONS))
    throw new Error("check instructions not found in the system prompt");
  return system.replace(
    CHECK_INSTRUCTIONS,
    `${FREE_LINE}\n${CHECK_INSTRUCTIONS}`,
  );
}

export interface RunResult {
  line: number;
  ms: number;
  /** Came from the thinking-off retry after a cut-off ("quick check" in the app). */
  quick: boolean;
  error?: string;
  verdict?: "correct" | "incorrect";
  explanation?: string;
  correction?: string;
  /** Verdict after the app's capital guard (only capitals differ -> correct). */
  guardedVerdict?: "correct" | "incorrect";
}

export async function checkOne(
  system: string,
  learner: string,
): Promise<Omit<RunResult, "line">> {
  const t0 = Date.now();
  try {
    const { data, fallback } = await callModel(
      system,
      JSON.stringify(
        { check: [{ id: 1, type: "free", learner_answer: learner }] },
        null,
        2,
      ),
      "perfekt_corrections",
      checkJsonSchema(true, false),
      AiCheckResponseSchema,
      0,
      REASONING_EFFORT_CHECK,
      {
        maxAttempts: MAX_ATTEMPTS_CHECK,
        maxTokens: CHECK_MAX_TOKENS,
        priority: PRIORITY.check,
      },
      (d) =>
        d.checks.length === 1 && d.checks[0].id === 1
          ? null
          : "Model results do not match the submitted exercise ids.",
    );
    const c = data.checks[0];
    return {
      ms: Date.now() - t0,
      quick: fallback,
      verdict: c.verdict,
      explanation: c.explanation,
      correction: c.correction,
      guardedVerdict: applyCapitalGuardText(learner, c.verdict, c.correction),
    };
  } catch (err) {
    return {
      ms: Date.now() - t0,
      quick: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const [selectionFile, outDir, runsArg] = process.argv.slice(2);
  if (!selectionFile || !outDir)
    throw new Error(
      "usage: src/benchmark/run.ts <selection.json> <out-dir> <runs>",
    );
  const runs = Number(runsArg) || 1;
  const items: Item[] = JSON.parse(readFileSync(selectionFile, "utf8")).items;
  const system = freeSentenceSystem();
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/system-prompt.txt`, system + "\n");

  console.log(`warming up ${MODEL} ...`);
  await checkOne(system, "Ich habe gestern Fußball gespielt.");

  for (let run = 1; run <= runs; run++) {
    const file = `${outDir}/run-${run}.json`;
    const done: { model: string; started: string; results: RunResult[] } =
      existsSync(file)
        ? JSON.parse(readFileSync(file, "utf8"))
        : { model: MODEL, started: new Date().toISOString(), results: [] };
    const finished = new Set(done.results.map((r) => r.line));
    for (const [k, item] of items.entries()) {
      if (finished.has(item.line)) continue;
      const r = await checkOne(system, item.learner);
      done.results.push({ line: item.line, ...r });
      writeFileSync(file, JSON.stringify(done, null, 1) + "\n");
      console.log(
        `run ${run} ${k + 1}/${items.length} line ${item.line} ${item.level} ${item.cls}: ${r.error ? "ERROR " + r.error : r.verdict} ${(r.ms / 1000).toFixed(1)} s${r.quick ? " (quick)" : ""}`,
      );
    }
  }
  console.log("done");
}

// Run only when started as a script (src/benchmark/openrouter.ts imports checkOne).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
