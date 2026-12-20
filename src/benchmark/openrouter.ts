// Benchmark v3 on OpenRouter: the same check as src/benchmark/run.ts
// (same prompt, schema, validation, token cap, thinking-off retry and capital
// guard, through the app's own callModel), sent to a cloud model instead of
// Ollama. Only the system prompt and the public Falko-MERLIN sentence are sent.
//
//   node ... src/benchmark/openrouter.ts <model> <selection.json> <out-dir> <runs> <expected-usd-per-check> <budget-usd>
//
// The key is read from .env.local (OPENROUTER_API_KEY) and never printed or
// written. Every request requires a provider that supports structured output,
// and the real cost of every call is read from OpenRouter's usage report.
// Stops (exit 2) when, after the first 10 checks, the mean real cost per check
// is above the expected cost, or when the spend reaches the budget.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Item } from "./lib";
import type { RunResult } from "./run";

/** Prices per million tokens; requests never go to a pricier provider. */
const PROVIDERS: Record<string, object> = {
  "anthropic/claude-opus-5.5": { max_price: { prompt: 4, completion: 20 } },
  "deepseek/deepseek-v4-pro-0813": {
    max_price: { prompt: 1.04, completion: 2.08 },
  },
  "nvidia/nemotron-3.5-super-vl:free": {},
};
// No OpenRouter endpoint of these models accepts `temperature` (checked
// 14 Dec 2026), so it is left out and the model's default applies.
const NO_TEMPERATURE = new Set(["anthropic/claude-opus-5.5"]);

interface Usage {
  costUsd: number;
  promptTokens: number;
  completionTokens: number;
  reasoningTokens: number;
  calls: number;
  providers: string[];
}
export interface OpenRouterResult extends RunResult, Partial<Usage> {}

function readKey(): string {
  const fromEnv = process.env.OPENROUTER_API_KEY;
  if (fromEnv) return fromEnv.trim();
  if (!existsSync(".env.local"))
    throw new Error("Set OPENROUTER_API_KEY or put it in .env.local");
  const text = readFileSync(".env.local", "utf8");
  const m = text.match(/^OPENROUTER_API_KEY=(.*)$/m);
  if (!m) throw new Error("OPENROUTER_API_KEY not found in .env.local");
  return m[1].trim().replace(/^["']|["']$/g, "");
}

async function main() {
  const [model, selectionFile, outDir, runsArg, expectedArg, budgetArg] =
    process.argv.slice(2);
  if (!model || !(model in PROVIDERS) || !selectionFile || !outDir)
    throw new Error(
      `usage: src/benchmark/openrouter.ts <${Object.keys(PROVIDERS).join("|")}> <selection.json> <out-dir> <runs> <expected-usd-per-check> <budget-usd>`,
    );
  const runs = Number(runsArg) || 1;
  const expected = Number(expectedArg);
  const budget = Number(budgetArg);
  if (!(expected >= 0) || !(budget >= 0))
    throw new Error("expected cost and budget are required");

  // The app's client reads these when lib/aiClient is first imported.
  process.env.AI_BASE_URL = "https://openrouter.ai/api/v1";
  process.env.AI_API_KEY = readKey();
  process.env.AI_MODEL = model;
  process.env.AI_REASONING_EFFORT_CHECK = "medium";
  const { client, MODEL } = await import("../lib/aiClient");
  const { checkOne, freeSentenceSystem } = await import("./run");

  // Add OpenRouter's provider rules and usage report to every request, and
  // add up the usage of the attempts of the current check.
  let current: Usage = newUsage();
  const completions = client.chat.completions;
  const create = completions.create.bind(completions);
  (completions as { create: unknown }).create = async (
    body: Record<string, unknown>,
    opts?: object,
  ) => {
    const { temperature, ...rest } = body;
    const c = await create(
      {
        ...(NO_TEMPERATURE.has(model) ? rest : { ...rest, temperature }),
        provider: { require_parameters: true, ...PROVIDERS[model] },
        usage: { include: true },
      } as never,
      opts as never,
    );
    const u = (c as { usage?: Record<string, unknown> }).usage ?? {};
    current.calls++;
    current.costUsd += Number(u.cost ?? 0);
    current.promptTokens += Number(u.prompt_tokens ?? 0);
    current.completionTokens += Number(u.completion_tokens ?? 0);
    current.reasoningTokens += Number(
      (u.completion_tokens_details as { reasoning_tokens?: number } | undefined)
        ?.reasoning_tokens ?? 0,
    );
    const provider = (c as { provider?: string }).provider;
    if (provider) current.providers.push(provider);
    return c;
  };

  const items: Item[] = JSON.parse(readFileSync(selectionFile, "utf8")).items;
  const system = freeSentenceSystem();
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/system-prompt.txt`, system + "\n");

  // Spend so far, across runs (from the saved files).
  let spent = 0;
  let checksSoFar = 0;
  for (let run = 1; run <= runs; run++) {
    const f = `${outDir}/run-${run}.json`;
    if (!existsSync(f)) continue;
    for (const r of JSON.parse(readFileSync(f, "utf8"))
      .results as OpenRouterResult[]) {
      spent += r.costUsd ?? 0;
      checksSoFar++;
    }
  }

  for (let run = 1; run <= runs; run++) {
    const file = `${outDir}/run-${run}.json`;
    const done: {
      model: string;
      started: string;
      results: OpenRouterResult[];
    } = existsSync(file)
      ? JSON.parse(readFileSync(file, "utf8"))
      : { model: MODEL, started: new Date().toISOString(), results: [] };
    const finished = new Set(done.results.map((r) => r.line));
    for (const [k, item] of items.entries()) {
      if (finished.has(item.line)) continue;
      current = newUsage();
      const r = await checkOne(system, item.learner);
      const result: OpenRouterResult = { line: item.line, ...r, ...current };
      done.results.push(result);
      writeFileSync(file, JSON.stringify(done, null, 1) + "\n");
      spent += current.costUsd;
      checksSoFar++;
      console.log(
        `${model} run ${run} ${k + 1}/${items.length} line ${item.line} ${item.level} ${item.cls}: ${r.error ? "ERROR " + r.error.split("\n")[0] : r.verdict} ${(r.ms / 1000).toFixed(1)} s${r.quick ? " (quick)" : ""} $${current.costUsd.toFixed(5)} (${current.promptTokens}+${current.completionTokens} tok, reasoning ${current.reasoningTokens}, ${current.providers.join(",")}) total $${spent.toFixed(4)}`,
      );
      if (expected > 0 && current.calls > 0 && current.costUsd === 0) {
        console.log(
          "STOP: a paid model reported no cost; spend is not being tracked",
        );
        process.exit(2);
      }
      if (
        checksSoFar === 3 &&
        done.results.length === 3 &&
        done.results.every((x) => x.error)
      ) {
        console.log("STOP: the first 3 checks all failed");
        process.exit(2);
      }
      if (checksSoFar === 10) {
        const mean = spent / 10;
        console.log(
          `cost check after 10: mean $${mean.toFixed(5)} per check, expected $${expected.toFixed(5)}`,
        );
        if (mean > expected) {
          console.log("STOP: real cost per check is above the estimate");
          process.exit(2);
        }
      }
      if (spent >= budget) {
        console.log(`STOP: budget of $${budget} reached`);
        process.exit(2);
      }
    }
  }
  console.log(`done, total $${spent.toFixed(4)}`);
}

function newUsage(): Usage {
  return {
    costUsd: 0,
    promptTokens: 0,
    completionTokens: 0,
    reasoningTokens: 0,
    calls: 0,
    providers: [],
  };
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
