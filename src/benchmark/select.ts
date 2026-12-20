// Benchmark v3, step 1: select the sentences (docs/method.md).
//   node ... src/benchmark/select.ts test   -> data/selection.json
//   node ... src/benchmark/select.ts pilot  -> .debug/benchmark-v3/pilot-selection.json
//     (5 dev sentences, to debug the scripts; never scored)
// Every selected test sentence is read by hand once. The result is in
// data/hand-labels.json: { "<line>": { "exclude"?: reason,
// "cls"?: corrected class, "goldPerfekt"?: corrected gold forms, "note": why } }. Excluded sentences are left out;
// a corrected class replaces the automatic one (which is approximate, e.g. an
// inserted copula "ist" counts as an auxiliary).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { selectItems, type Item } from "./lib";

const mode = process.argv[2];
if (mode !== "test" && mode !== "pilot")
  throw new Error("usage: src/benchmark/select.ts test|pilot");

function count(items: Item[]) {
  const out: Record<string, Record<string, number>> = {};
  for (const it of items) {
    out[it.level] ??= {};
    out[it.level][it.cls] = (out[it.level][it.cls] ?? 0) + 1;
  }
  return out;
}

if (mode === "pilot") {
  const dev = selectItems("dev");
  // A fixed, varied handful: 2 with a Perfekt error, 2 with other errors, 1 without errors.
  const pick = (cls: Item["cls"], n: number) =>
    dev
      .filter((x) => x.cls === cls && x.src.split(" ").length <= 30)
      .slice(0, n);
  const pilot = [
    ...pick("perfekt-error", 2),
    ...pick("other-errors", 2),
    ...pick("no-error", 1),
  ];
  mkdirSync(".debug/benchmark-v3", { recursive: true });
  writeFileSync(
    ".debug/benchmark-v3/pilot-selection.json",
    JSON.stringify({ split: "dev", items: pilot }, null, 1) + "\n",
  );
  console.log(
    `pilot: ${pilot.length} dev sentences written to .debug/benchmark-v3/pilot-selection.json`,
  );
} else {
  const all = selectItems("test");
  const labelFile = "data/hand-labels.json";
  const labels: Record<
    string,
    {
      exclude?: string;
      cls?: Item["cls"];
      goldPerfekt?: string[];
      note?: string;
    }
  > = existsSync(labelFile) ? JSON.parse(readFileSync(labelFile, "utf8")) : {};
  const excluded = Object.fromEntries(
    Object.entries(labels).filter(([, l]) => l.exclude),
  );
  const reclassified = Object.entries(labels).filter(([, l]) => l.cls).length;
  const items = all
    .filter((x) => !(String(x.line) in excluded))
    .map((x) => {
      const l = labels[String(x.line)];
      if (!l) return x;
      return {
        ...x,
        ...(l.cls && { autoCls: x.cls, cls: l.cls }),
        ...(l.goldPerfekt && {
          autoGoldPerfekt: x.goldPerfekt,
          goldPerfekt: l.goldPerfekt,
        }),
        ...(l.note && { handNote: l.note }),
      };
    });
  mkdirSync("data", { recursive: true });
  writeFileSync(
    "data/selection.json",
    JSON.stringify(
      {
        source:
          "Falko-MERLIN GEC corpus (Boyd 2018), test split; CEFR levels from MERLIN (Boyd et al. 2014) via UniversalCEFR merlin-de.json. CC BY-SA 4.0.",
        split: "test",
        matched: all.length,
        excluded: Object.keys(excluded).length,
        reclassified,
        counts: count(items),
        items,
      },
      null,
      1,
    ) + "\n",
  );
  console.log(
    `test: ${all.length} matched, ${Object.keys(excluded).length} excluded and ${reclassified} reclassified by hand, ${items.length} selected`,
  );
  console.log(JSON.stringify(count(items)));
}
