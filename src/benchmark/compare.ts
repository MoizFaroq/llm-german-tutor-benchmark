// Benchmark v3: one comparison table from the scores.json that
// src/benchmark/score.ts writes for each model.
//
//   node ... src/benchmark/compare.ts <out.md> <score-dir> [<score-dir> ...]
// Writes the table section only; the surrounding text of
// results/v3-cloud/openrouter-comparison.md is kept between the markers
// <!-- table:start --> and <!-- table:end -->.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

interface Scores {
  model: string;
  runs: number;
  checks: number;
  metrics: Record<string, Record<string, [number, number][]>>;
  meanMs: number;
  medianMs: number;
  quick: number;
  errors: number;
  sameVerdictAllRuns: number | null;
  costUsd: number;
  handPending: number;
}

const [outFile, ...dirs] = process.argv.slice(2);
if (!outFile || dirs.length === 0)
  throw new Error(
    "usage: src/benchmark/compare.ts <out.md> <score-dir> [<score-dir> ...]",
  );
const all: Scores[] = dirs.map((d) =>
  JSON.parse(readFileSync(`${d}/scores.json`, "utf8")),
);

/** Summed over runs: "a/b (x%)". */
function sum(s: Scores, group: string, metric: string): string {
  const v = s.metrics[group][metric];
  const a = v.reduce((x, [n]) => x + n, 0);
  const b = v.reduce((x, [, d]) => x + d, 0);
  return b ? `${Math.round((100 * a) / b)}% (${a}/${b})` : "–";
}
function rate(s: Scores, group: string, metric: string): number {
  const v = s.metrics[group][metric];
  const b = v.reduce((x, [, d]) => x + d, 0);
  return b ? v.reduce((x, [n]) => x + n, 0) / b : 0;
}
const usd = (x: number) =>
  x === 0 ? "$0" : x < 0.01 ? `$${x.toFixed(5)}` : `$${x.toFixed(4)}`;

const rows: string[][] = [
  ["Model", ...all.map((s) => `\`${s.model}\``)],
  ["Runs (checks)", ...all.map((s) => `${s.runs} (${s.checks})`)],
  [
    "Verdict accuracy, all",
    ...all.map((s) => sum(s, "All", "Verdict accuracy")),
  ],
  ["Verdict accuracy, A2", ...all.map((s) => sum(s, "A2", "Verdict accuracy"))],
  ["Verdict accuracy, B1", ...all.map((s) => sum(s, "B1", "Verdict accuracy"))],
  [
    "Perfekt errors found and fixed",
    ...all.map((s) => sum(s, "All", "Perfekt errors found and fixed")),
  ],
  [
    "Perfekt errors: verdict incorrect",
    ...all.map((s) => sum(s, "All", "Perfekt errors: verdict only")),
  ],
  [
    "Other errors: verdict incorrect",
    ...all.map((s) => sum(s, "All", "Other errors: verdict incorrect")),
  ],
  [
    "Sentence false alarms (error-free called wrong)",
    ...all.map((s) => sum(s, "All", "Sentence false alarms")),
  ],
  [
    "Error-free flagged only for punctuation",
    ...all.map((s) => sum(s, "All", "No-error: punctuation flagged")),
  ],
  [
    "Perfekt false alarms (correct Perfekt changed)",
    ...all.map((s) => sum(s, "All", "Perfekt false alarms")),
  ],
  [
    "Same verdict in every run",
    ...all.map((s) =>
      s.sameVerdictAllRuns === null
        ? "– (1 run)"
        : `${s.sameVerdictAllRuns}/82`,
    ),
  ],
  ["Failed checks (no answer)", ...all.map((s) => `${s.errors}/${s.checks}`)],
  [
    "Quick checks (cut off, retried without thinking)",
    ...all.map((s) => `${s.quick}/${s.checks}`),
  ],
  [
    "Time per check: mean / median",
    ...all.map(
      (s) =>
        `${(s.meanMs / 1000).toFixed(1)} s / ${(s.medianMs / 1000).toFixed(1)} s`,
    ),
  ],
  [
    "Real cost per check",
    ...all.map((s) =>
      s.model === "gemma4:12b" ? "$0 (local GPU)" : usd(s.costUsd / s.checks),
    ),
  ],
  [
    "Real cost, all checks",
    ...all.map((s) => (s.model === "gemma4:12b" ? "$0" : usd(s.costUsd))),
  ],
  [
    "Correct verdicts per $1",
    ...all.map((s) => {
      if (s.costUsd === 0) return "no API cost";
      const right = rate(s, "All", "Verdict accuracy") * s.checks;
      return Math.round(right / s.costUsd).toLocaleString("en");
    }),
  ],
  [
    "Perfekt errors found and fixed per $1",
    ...all.map((s) => {
      if (s.costUsd === 0) return "no API cost";
      const v = s.metrics.All["Perfekt errors found and fixed"];
      const found = v.reduce((x, [n]) => x + n, 0);
      return Math.round(found / s.costUsd).toLocaleString("en");
    }),
  ],
];
const pending = all.filter((s) => s.handPending > 0);
const table = [
  "| " + rows[0].join(" | ") + " |",
  "|" + rows[0].map(() => "---").join("|") + "|",
  ...rows.slice(1).map((r) => `| ${r.join(" | ")} |`),
  "",
  "Percentages are over all checks of all runs (summed). " +
    (pending.length
      ? `**Hand checks still pending for: ${pending.map((s) => s.model).join(", ")}.**`
      : "Every automatic Perfekt miss, Perfekt change and false alarm was judged by hand."),
].join("\n");

const START = "<!-- table:start -->";
const END = "<!-- table:end -->";
const text = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
const out =
  text.includes(START) && text.includes(END)
    ? text.slice(0, text.indexOf(START) + START.length) +
      "\n" +
      table +
      "\n" +
      text.slice(text.indexOf(END))
    : `${START}\n${table}\n${END}\n`;
writeFileSync(outFile, out);
console.log(`wrote ${outFile}`);
