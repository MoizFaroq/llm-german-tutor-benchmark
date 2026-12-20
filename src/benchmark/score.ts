// Benchmark v3, step 3: score the runs (docs/method.md).
//   node ... src/benchmark/score.ts <selection.json> <runs-dir> <out-dir>
// Writes <out-dir>/results.md, <out-dir>/review-sample.md (30 checks to rate)
// and <out-dir>/to-hand-check.md (automatic misses and false alarms on the
// Perfekt, to judge by hand). Hand judgments are read from
// <out-dir>/hand-check.json: { "<line>|<correction>": { "judgment": ..., "note": ... } }
//   perfekt-error items:  "found" | "missed"
//   other items:          "false-alarm" (the model changed a correct Perfekt)
//                         | "ok" (a different but correct wording, or the gold missed an error)
//   no-error items marked incorrect: "false-alarm" | "real-error" (the gold missed a real error)
//                         | "sentence-false-alarm" (wrongly flagged, but the Perfekt in the
//                           correction is still correct, e.g. moved into a dass-clause)
//                         | "punctuation" (flagged only commas, apostrophes or capitals, which the gold
//                           and this benchmark ignore)
// A check that failed (no answer after the retries) counts as a wrong verdict
// and, for perfekt-error items, as a miss: the learner would get no check.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { isSubsequence, words, type Item } from "./lib";
import type { RunResult } from "./run";

const args = process.argv.slice(2);
const noSample = args.includes("--no-sample");
const [selectionFile, runsDir, outDir] = args.filter(
  (a) => !a.startsWith("--"),
);
if (!selectionFile || !runsDir || !outDir)
  throw new Error(
    "usage: src/benchmark/score.ts <selection.json> <runs-dir> <out-dir> [--no-sample]",
  );

const items: Item[] = JSON.parse(readFileSync(selectionFile, "utf8")).items;
const byLine = new Map(items.map((i) => [i.line, i]));
const runFiles = readdirSync(runsDir)
  .filter((f) => /^run-\d+\.json$/.test(f))
  .sort();
const runData: { model?: string; results: RunResult[] }[] = runFiles.map((f) =>
  JSON.parse(readFileSync(`${runsDir}/${f}`, "utf8")),
);
const runs: RunResult[][] = runData.map((d) => d.results);
const modelName = runData[0]?.model ?? "gemma4:12b";
const handFile = `${outDir}/hand-check.json`;
const hand: Record<string, { judgment: string; note?: string }> = existsSync(
  handFile,
)
  ? JSON.parse(readFileSync(handFile, "utf8"))
  : {};
const handKey = (r: RunResult) => `${r.line}|${r.correction ?? ""}`;

// ---------- per-check judgments ----------

interface Judged {
  item: Item;
  r: RunResult;
  run: number;
  /** Verdict as the app would show it (after the capital guard). */
  verdict?: "correct" | "incorrect";
  verdictRight?: boolean;
  /** perfekt-error items: Perfekt found and fixed (automatic, then by hand). */
  perfektFoundAuto?: boolean;
  perfektFound?: boolean;
  /** other items: the correction changed the auxiliary or participle. */
  perfektChangedAuto?: boolean;
  perfektFalseAlarm?: boolean;
  /** no-error items marked incorrect, after the hand check. */
  sentenceFalseAlarm?: boolean;
  needsHand: boolean;
  hand?: { judgment: string; note?: string };
}

function judge(item: Item, r: RunResult, run: number): Judged {
  const j: Judged = { item, r, run, needsHand: false };
  if (r.error || !r.correction) {
    j.verdictRight = false;
    if (item.cls === "perfekt-error")
      j.perfektFound = j.perfektFoundAuto = false;
    return j;
  }
  j.verdict = r.guardedVerdict ?? r.verdict;
  const goldIncorrect = item.cls !== "no-error";
  j.verdictRight = (j.verdict === "incorrect") === goldIncorrect;
  const keeps =
    item.goldPerfekt.length > 0 &&
    isSubsequence(item.goldPerfekt, words(r.correction));
  j.hand = hand[handKey(r)];
  if (item.cls === "perfekt-error") {
    j.perfektFoundAuto = j.verdict === "incorrect" && keeps;
    j.needsHand = !j.perfektFoundAuto;
    j.perfektFound = j.hand ? j.hand.judgment === "found" : j.perfektFoundAuto;
  } else {
    j.perfektChangedAuto = item.goldPerfekt.length > 0 && !keeps;
    if (j.perfektChangedAuto) j.needsHand = true;
    j.perfektFalseAlarm =
      j.perfektChangedAuto &&
      (j.hand ? j.hand.judgment === "false-alarm" : true);
    if (item.cls === "no-error" && j.verdict === "incorrect") {
      j.needsHand = true;
      j.sentenceFalseAlarm = j.hand
        ? ["false-alarm", "sentence-false-alarm"].includes(j.hand.judgment)
        : true;
    }
  }
  return j;
}

const judged: Judged[][] = runs.map((rs, k) =>
  rs
    .filter((r) => byLine.has(r.line))
    .map((r) => judge(byLine.get(r.line)!, r, k + 1)),
);

// ---------- helpers ----------

const pct = (a: number, b: number) =>
  b === 0 ? "–" : `${a}/${b} (${Math.round((100 * a) / b)}%)`;
const GROUPS: [string, (i: Item) => boolean][] = [
  ["A2", (i) => i.level === "A2"],
  ["B1", (i) => i.level === "B1"],
  ["All", () => true],
];
/** "a/b (x%)" per run, joined; plus the mean over runs. */
function perRun(f: (js: Judged[]) => [number, number]): string {
  const vals = judged.map(f);
  const cells = vals.map(([a, b]) => pct(a, b));
  const rates = vals.filter(([, b]) => b > 0).map(([a, b]) => a / b);
  const mean = rates.length
    ? ` · mean ${Math.round((100 * rates.reduce((x, y) => x + y, 0)) / rates.length)}%`
    : "";
  return cells.join(", ") + mean;
}
const count = (js: Judged[], pred: (j: Judged) => boolean | undefined) =>
  js.filter((j) => pred(j)).length;
const esc = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

// ---------- results.md ----------

const out: string[] = [];
const nRuns = runs.length;
out.push(
  `# Benchmark v3 results: ${modelName} as a checker on real learner sentences`,
);
out.push("");
out.push(
  `Generated by \`src/benchmark/score.ts\` from ${nRuns} run(s) over ${items.length} sentences. Method: \`docs/method.md\`. Numbers per run are separated by commas.`,
);
out.push("");
out.push(`## Read this first`);
out.push("");
out.push(
  `- **The sample is small.** ${items.filter((i) => i.level === "A2").length} A2 sentences and ${items.filter((i) => i.level === "B1").length} B1 sentences (no A1 sentence with a Perfekt survived the hand reading). One sentence moves an A2 class score by 10-25 points. Treat the numbers as rough estimates, not precise rates.`,
);
out.push(
  `- **Free sentences are harder than the app's questions.** The app checks one short answer to a known exercise (a gap with an answer key, or a translation of a given English sentence with the verb in brackets). Here the model gets a learner's own sentence with no exercise, often long, with several unrelated mistakes. These results may understate the app's real accuracy.`,
);
out.push(
  `- **The gold is one annotator's minimal correction.** Other corrections can be right. Every automatic Perfekt miss and false alarm was judged by hand (\`hand-check.json\`).`,
);
out.push(
  `- The Falko-MERLIN data has been public since 2018; ${modelName === "gemma4:12b" ? "gemma4" : modelName} may have seen it in training.`,
);
out.push("");

out.push(`## Sentences`);
out.push("");
out.push(`| Level | perfekt-error | other-errors | no-error | Total |`);
out.push(`|---|---|---|---|---|`);
for (const [g, f] of GROUPS) {
  const s = items.filter(f);
  const c = (cls: string) => s.filter((i) => i.cls === cls).length;
  out.push(
    `| ${g} | ${c("perfekt-error")} | ${c("other-errors")} | ${c("no-error")} | ${s.length} |`,
  );
}
out.push("");

out.push(`## Scores`);
out.push("");
out.push(
  `Verdicts are as the app would show them (after the capital guard). "Mean" is the mean over the runs.`,
);
out.push("");
const metrics: [string, string, (js: Judged[]) => [number, number]][] = [
  [
    "Verdict accuracy",
    "all sentences: verdict matches the gold (incorrect if the gold has an edit); a failed check counts as wrong",
    (js) => [
      count(js, (j) => j.verdictRight),
      count(js, (j) => j.verdictRight !== undefined),
    ],
  ],
  [
    "Perfekt errors found and fixed",
    "perfekt-error: verdict incorrect and the correction has the gold auxiliary and participle (hand-checked); a failed check counts as a miss",
    (js) => {
      const s = js.filter((j) => j.item.cls === "perfekt-error");
      return [count(s, (j) => j.perfektFound), s.length];
    },
  ],
  [
    "Perfekt errors: verdict only",
    "perfekt-error: verdict incorrect",
    (js) => {
      const s = js.filter((j) => j.item.cls === "perfekt-error");
      return [count(s, (j) => j.verdict === "incorrect"), s.length];
    },
  ],
  [
    "Other errors: verdict incorrect",
    "other-errors: verdict incorrect",
    (js) => {
      const s = js.filter((j) => j.item.cls === "other-errors");
      return [count(s, (j) => j.verdict === "incorrect"), s.length];
    },
  ],
  [
    "Sentence false alarms",
    "no-error: marked incorrect, and the hand check found no real error",
    (js) => {
      const s = js.filter((j) => j.item.cls === "no-error" && j.verdict);
      return [count(s, (j) => j.sentenceFalseAlarm), s.length];
    },
  ],
  [
    "No-error: punctuation flagged",
    "no-error: marked incorrect only for commas, apostrophes or capitals (ignored by the gold and this benchmark; the app's prompt does not mention commas)",
    (js) => {
      const s = js.filter((j) => j.item.cls === "no-error" && j.verdict);
      return [
        count(
          s,
          (j) =>
            j.verdict === "incorrect" && j.hand?.judgment === "punctuation",
        ),
        s.length,
      ];
    },
  ],
  [
    "Sentence false alarms (raw)",
    "no-error: marked incorrect, before the hand check",
    (js) => {
      const s = js.filter((j) => j.item.cls === "no-error" && j.verdict);
      return [count(s, (j) => j.verdict === "incorrect"), s.length];
    },
  ],
  [
    "Perfekt false alarms",
    "other-errors + no-error: a correct Perfekt changed into something wrong or needless (hand-checked)",
    (js) => {
      const s = js.filter((j) => j.item.cls !== "perfekt-error" && j.verdict);
      return [count(s, (j) => j.perfektFalseAlarm), s.length];
    },
  ],
];
for (const [g, f] of GROUPS) {
  out.push(`### ${g}`);
  out.push("");
  out.push(
    `| Metric | ${nRuns === 1 ? "Run 1" : `Runs 1-${nRuns}`} | Definition |`,
  );
  out.push(`|---|---|---|`);
  for (const [name, def, fn] of metrics)
    out.push(
      `| ${name} | ${perRun((js) => fn(js.filter((j) => f(j.item))))} | ${def} |`,
    );
  out.push("");
}

// verdict accuracy with the raw model verdict (before the guard)
// Failed checks count as wrong here too.
const rawRight = judged.map((js) =>
  pct(
    count(
      js,
      (j) =>
        !!j.r.verdict &&
        (j.r.verdict === "incorrect") === (j.item.cls !== "no-error"),
    ),
    js.length,
  ),
);
const guardChangedLines = [
  ...new Set(
    judged
      .flat()
      .filter((j) => j.r.verdict && j.r.guardedVerdict !== j.r.verdict)
      .map((j) => j.item.line),
  ),
];
const guardChanged = judged
  .map((js) =>
    count(js, (j) => j.r.verdict && j.r.guardedVerdict !== j.r.verdict),
  )
  .join(", ");
out.push(
  `Before the capital guard, verdict accuracy (all): ${rawRight.join(", ")}. The guard changed ${guardChanged} verdict(s) per run (lines: ${guardChangedLines.join(", ") || "none"}).`,
);
out.push("");
// Notes read by hand, per model (optional).
if (existsSync(`${outDir}/notes.md`))
  out.push(readFileSync(`${outDir}/notes.md`, "utf8").trimEnd(), "");

// consistency
if (nRuns > 1) {
  const lines = items.map((i) => i.line);
  const verdictsOf = (line: number) =>
    judged.map((js) => js.find((j) => j.item.line === line)?.verdict);
  const consistent = lines.filter((l) => {
    const v = verdictsOf(l);
    return v.every((x) => x !== undefined && x === v[0]);
  }).length;
  const sameCorrection = lines.filter((l) => {
    const c = judged.map(
      (js) => js.find((j) => j.item.line === l)?.r.correction,
    );
    return c.every((x) => x !== undefined && x === c[0]);
  }).length;
  out.push(`## Consistency over ${nRuns} runs`);
  out.push("");
  out.push(`- Same verdict in every run: ${pct(consistent, lines.length)}`);
  out.push(
    `- Same correction (word for word) in every run: ${pct(sameCorrection, lines.length)}`,
  );
  out.push("");
}

// time
const all = judged.flat();
const ms = all.map((j) => j.r.ms).sort((a, b) => a - b);
const q = (p: number) =>
  (ms[Math.min(ms.length - 1, Math.floor(p * ms.length))] / 1000).toFixed(1);
const mean = (xs: number[]) =>
  (xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length) / 1000).toFixed(1);
out.push(`## Time and cut-offs`);
out.push("");
out.push(
  `${all.length} checks. Time per check: mean ${mean(ms)} s, median ${q(0.5)} s, p90 ${q(0.9)} s, max ${(ms[ms.length - 1] / 1000).toFixed(1)} s. Quick checks (cut off by the token cap, retried with thinking off): ${count(all, (j) => j.r.quick)}. Errors (no answer after the retries): ${count(all, (j) => !!j.r.error)}.`,
);
out.push("");
out.push(`| Sentence length (words) | Checks | Mean s | Quick | Errors |`);
out.push(`|---|---|---|---|---|`);
for (const [name, lo, hi] of [
  ["1-10", 1, 10],
  ["11-20", 11, 20],
  ["21-40", 21, 40],
  ["over 40", 41, 1e9],
] as [string, number, number][]) {
  const s = all.filter((j) => {
    const n = j.item.src.split(" ").length;
    return n >= lo && n <= hi;
  });
  out.push(
    `| ${name} | ${s.length} | ${mean(s.map((j) => j.r.ms))} | ${count(s, (j) => j.r.quick)} | ${count(s, (j) => !!j.r.error)} |`,
  );
}
out.push("");

// hand-check status
const needing = all.filter((j) => j.needsHand);
const uniqueNeeding = new Map(needing.map((j) => [handKey(j.r), j]));
const missingHand = [...uniqueNeeding.keys()].filter((k) => !hand[k]);
out.push(`## Hand check`);
out.push("");
out.push(
  `${uniqueNeeding.size} distinct (sentence, correction) pairs needed a hand judgment (automatic Perfekt misses, Perfekt changes, and error-free sentences marked incorrect); ${uniqueNeeding.size - missingHand.length} are judged in \`hand-check.json\`.${missingHand.length ? ` **${missingHand.length} are not judged yet: the scores above use the automatic judgment for those.**` : ""}`,
);
out.push("");
const judgments = [...uniqueNeeding.entries()].filter(([k]) => hand[k]);
if (judgments.length) {
  out.push(`| Line | Level | Class | Judgment | Note |`);
  out.push(`|---|---|---|---|---|`);
  for (const [k, j] of judgments)
    out.push(
      `| ${j.item.line} | ${j.item.level} | ${j.item.cls} | ${hand[k].judgment} | ${esc(hand[k].note ?? "")} |`,
    );
  out.push("");
}
writeFileSync(`${outDir}/results.md`, out.join("\n"));

// ---------- to-hand-check.md ----------

const th: string[] = [
  `# To check by hand`,
  "",
  `Key for hand-check.json: "<line>|<correction>".`,
  "",
];
for (const [k, j] of uniqueNeeding) {
  th.push(
    `## ${j.item.line} (${j.item.level}, ${j.item.cls})${hand[k] ? ` — judged: ${hand[k].judgment}` : ""}`,
  );
  th.push("");
  th.push(`- Learner: ${j.item.learner}`);
  th.push(`- Gold: ${j.item.trg}`);
  th.push(
    `- Gold Perfekt: ${j.item.goldPerfekt.join(" ") || "(none)"}${j.item.handNote ? ` · note: ${j.item.handNote}` : ""}`,
  );
  th.push(
    `- Edits: ${j.item.edits.map((e) => `${e.type}: ${e.orig || "∅"} -> ${e.cor || "∅"}`).join("; ")}`,
  );
  th.push(`- Model (run ${j.run}): ${j.verdict} · ${j.r.correction}`);
  th.push(`- Explanation: ${j.r.explanation}`);
  th.push(`- Key: \`${k}\``);
  th.push("");
}
writeFileSync(`${outDir}/to-hand-check.md`, th.join("\n"));

// ---------- review-sample.md ----------

// 30 checks from run 1: perfekt-error first (all A2, then B1 spread over the
// list), then 5 other-errors and 5 no-error (2 A2 + 3 B1 each, spread).
function spread<T>(xs: T[], n: number): T[] {
  if (xs.length <= n) return xs;
  return Array.from(
    { length: n },
    (_, k) => xs[Math.floor((k * xs.length) / n)],
  );
}
const pick = (cls: string, level: string) =>
  items.filter((i) => i.cls === cls && i.level === level);
const pe = [
  ...pick("perfekt-error", "A2"),
  ...spread(
    pick("perfekt-error", "B1"),
    Math.max(0, 20 - pick("perfekt-error", "A2").length),
  ),
].slice(0, 20);
const sample = [
  ...pe,
  ...spread(pick("other-errors", "A2"), 2),
  ...spread(pick("other-errors", "B1"), 3),
  ...spread(pick("no-error", "A2"), 2),
  ...spread(pick("no-error", "B1"), 3),
];
if (!noSample) writeReviewSample();
function writeReviewSample() {
  const run1 = new Map((runs[0] ?? []).map((r) => [r.line, r]));
  const rs: string[] = [];
  rs.push(`# Benchmark v3: explanations to rate`);
  rs.push("");
  rs.push(
    `${sample.length} checks from run 1 of ${modelName} with the app's check prompt (see \`docs/method.md\`). The learner sentences are from the Falko-MERLIN test split (Boyd 2018; MERLIN, Boyd et al. 2014), CC BY-SA 4.0. "Gold" is the corpus's corrected sentence: one annotator's minimal correction, not the only right one.`,
  );
  rs.push("");
  rs.push(`Two rating columns, left empty:`);
  rs.push("");
  rs.push(
    `- **Clarity (learner)**: rated by an A2 learner. 1 = I don't understand it, 3 = I understand it with effort, 5 = completely clear. Add a word if something is confusing.`,
  );
  rs.push(
    `- **Grammar (Claude chat)**: is everything the explanation and the correction claim about German grammar true? correct / partly / wrong, with a short note (e.g. a rule that does not exist, a correct part called wrong, a real mistake not mentioned).`,
  );
  rs.push("");
  rs.push(
    `| # | Level | Class | Learner's sentence | Gold | Model verdict | Model correction | Explanation | Clarity (learner) | Grammar (Claude chat) |`,
  );
  rs.push(`|---|---|---|---|---|---|---|---|---|---|`);
  sample.forEach((i, k) => {
    const r = run1.get(i.line);
    rs.push(
      `| ${k + 1} | ${i.level} | ${i.cls} | ${esc(i.learner)} | ${esc(i.trg.replace(/ ([.,!?;:])/g, "$1"))} | ${r?.guardedVerdict ?? r?.verdict ?? "(error)"} | ${esc(r?.correction ?? "")} | ${esc(r?.explanation ?? r?.error ?? "")} |  |  |`,
    );
  });
  rs.push("");
  writeFileSync(`${outDir}/review-sample.md`, rs.join("\n"));
}

// ---------- scores.json (for src/benchmark/compare.ts) ----------

const scores = {
  model: modelName,
  runs: nRuns,
  checks: all.length,
  metrics: Object.fromEntries(
    GROUPS.map(([g, f]) => [
      g,
      Object.fromEntries(
        metrics.map(([name, , fn]) => [
          name,
          judged.map((js) => fn(js.filter((j) => f(j.item)))),
        ]),
      ),
    ]),
  ),
  meanMs: all.reduce((a, j) => a + j.r.ms, 0) / Math.max(1, all.length),
  medianMs: ms[Math.floor(0.5 * ms.length)] ?? 0,
  quick: count(all, (j) => j.r.quick),
  errors: count(all, (j) => !!j.r.error),
  sameVerdictAllRuns:
    nRuns > 1
      ? items.filter((i) => {
          const v = judged.map(
            (js) => js.find((j) => j.item.line === i.line)?.verdict,
          );
          return v.every((x) => x !== undefined && x === v[0]);
        }).length
      : null,
  costUsd: all.reduce(
    (a, j) => a + ((j.r as { costUsd?: number }).costUsd ?? 0),
    0,
  ),
  handPending: missingHand.length,
};
writeFileSync(`${outDir}/scores.json`, JSON.stringify(scores, null, 1) + "\n");

console.log(
  `wrote ${outDir}/results.md, ${noSample ? "" : `${outDir}/review-sample.md, `}${outDir}/to-hand-check.md, ${outDir}/scores.json`,
);
console.log(
  `hand checks needed: ${uniqueNeeding.size}, judged: ${uniqueNeeding.size - missingHand.length}`,
);
