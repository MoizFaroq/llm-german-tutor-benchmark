// Shared helpers for benchmark v3 (docs/method.md): reading
// Falko-MERLIN, finding Perfekt constructions, and comparing corrections.
// The Perfekt rule was built on the dev split only and is frozen.
import { readFileSync } from "node:fs";

export const DATA = ".data/datasets";
export const LEVELS = ["A1", "A2", "B1"];

export interface Edit {
  /** Token span in the learner's sentence (m2 offsets). */
  a: number;
  e: number;
  type: string;
  /** Learner's words in the span. */
  orig: string;
  /** Gold correction for the span ("" = delete). */
  cor: string;
}

export interface Item {
  /** Line number in fm-<split>.src, counted from 1. */
  line: number;
  textId: string;
  level: string;
  cls: "perfekt-error" | "other-errors" | "no-error";
  /** Learner's sentence, tokenised as in the corpus. */
  src: string;
  /** Gold corrected sentence, tokenised. */
  trg: string;
  /** What the model gets: the learner's sentence with normal spacing. */
  learner: string;
  /** Non-trivial gold edits (case-only and punctuation edits left out). */
  edits: Edit[];
  /** Auxiliaries and participles of the gold sentence, in order (lowercase). */
  goldPerfekt: string[];
  /** Set by the hand labels (data/hand-labels.json). */
  autoCls?: Item["cls"];
  autoGoldPerfekt?: string[];
  handNote?: string;
}

const AUX = new Set(
  "habe hab hast hat haben habt bin bist ist sind seid".split(" "),
);
const HABEN = new Set("habe hab hast hat haben habt".split(" "));
const STOP = new Set(
  "bereit bekannt bestimmt beliebt berühmt verheiratet verliebt verrückt gesund geschieden interessiert begeistert verabredet entfernt gestern gegen genau gern gerne genug gemeinsam geehrte geehrter verschieden gesamt erwachsen bequem besonders bekommt versteht erst".split(
    " ",
  ),
);
const SEP =
  "ab|an|auf|aus|ein|mit|nach|vor|zu|zurück|weg|fern|her|hin|los|um|weiter|kennen|statt|teil|fest|da|dabei|herum|zusammen|vorbei|hinaus|heraus|herein|hinein|kaputt|spazieren";
const SEP_RE = new RegExp(`^(${SEP})ge[a-zäöüß]{2,}(t|en|n)$`);
// -en words with an inseparable prefix look like infinitives ("besuchen"), so
// only known irregular participles count.
const INSEP_EN = new Set(
  "bekommen verstanden vergessen begonnen verloren erhalten beschrieben besprochen entschieden empfohlen verboten verlassen geblieben erschienen bestanden betrogen verschwunden vertrieben verglichen entstanden empfunden erfahren ergriffen gewonnen zerbrochen misslungen gelungen verschlafen verbracht unterschrieben übernommen überwiesen".split(
    " ",
  ),
);

function isParticiple(t: string, sentenceHasHaben: boolean): boolean {
  if (/^ge[a-zäöüß]{2,}(t|en|n)$/.test(t)) return true;
  if (SEP_RE.test(t))
    return !/geben$|gehen$/.test(t) || /gegeben$|gegangen$/.test(t);
  if (/^[a-zäöüß]{3,}iert$/.test(t))
    return sentenceHasHaben || t === "passiert";
  if (/^(be|ver|er|ent|zer|emp|miss|über|unter)[a-zäöüß]{2,}t$/.test(t))
    return true;
  return INSEP_EN.has(t);
}

export function isAux(w: string): boolean {
  return AUX.has(w.toLowerCase());
}

/** Indices of auxiliaries and participle-like words, or null if not both. */
export function perfekt(
  tokens: string[],
): { aux: number[]; part: number[] } | null {
  const aux: number[] = [];
  const part: number[] = [];
  const hasHaben = tokens.some((t) => HABEN.has(t.toLowerCase()));
  tokens.forEach((t, i) => {
    if (AUX.has(t.toLowerCase())) aux.push(i);
    else if (
      t === t.toLowerCase() &&
      isParticiple(t, hasHaben) &&
      !STOP.has(t) &&
      tokens[i - 1]?.toLowerCase() !== "zu"
    )
      part.push(i);
  });
  return aux.length && part.length ? { aux, part } : null;
}

/**
 * Each participle and its auxiliary, in sentence order, lowercase. The
 * auxiliary is the word right after the participle if that is one (end of a
 * subordinate clause: "geschrieben hast"), otherwise the nearest one before it
 * (main clause: "habe ... gearbeitet"), otherwise the nearest one after it.
 */
export function perfektForms(
  tokens: string[],
  p: { aux: number[]; part: number[] },
): string[] {
  const keep = new Set<number>();
  for (const k of p.part) {
    keep.add(k);
    const before = p.aux.filter((a) => a < k);
    const after = p.aux.filter((a) => a > k);
    keep.add(
      p.aux.includes(k + 1)
        ? k + 1
        : before.length
          ? before[before.length - 1]
          : after[0],
    );
  }
  return [...keep].sort((x, y) => x - y).map((k) => tokens[k].toLowerCase());
}

/** A word that the rule counts as an auxiliary or participle (out of context). */
function perfektWord(w: string): boolean {
  return (
    AUX.has(w.toLowerCase()) ||
    (w === w.toLowerCase() && isParticiple(w, true) && !STOP.has(w))
  );
}

/** Case-only and punctuation-only edits are ignored, as the app ignores them. */
export function isTrivial(e: Edit): boolean {
  return /PUNCT/.test(e.type) || e.orig.toLowerCase() === e.cor.toLowerCase();
}

/** Join corpus tokens with normal spacing ("Hallo Jens , ich" -> "Hallo Jens, ich"). */
export function detokenise(s: string): string {
  return s
    .replace(/ ([.,!?;:)\]])/g, "$1")
    .replace(/([(\[]) /g, "$1")
    .replace(/ ([´'’]) ?/g, "$1")
    .trim();
}

/** Lowercase word tokens of a sentence, punctuation removed. */
export function words(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^a-zäöüß0-9-]+/)
    .filter(Boolean);
}

/** True if every word of needle appears in haystack, in order. */
export function isSubsequence(needle: string[], haystack: string[]): boolean {
  let i = 0;
  for (const w of haystack) if (i < needle.length && w === needle[i]) i++;
  return i === needle.length;
}

function readLines(file: string): string[] {
  return readFileSync(file, "utf8")
    .replace(/\r/g, "")
    .replace(/\n$/, "")
    .split("\n");
}

/** All A1-B1 MERLIN sentences of a split that contain a Perfekt, classified. */
export function selectItems(split: "dev" | "test"): Item[] {
  const levels = new Map(
    (
      JSON.parse(readFileSync(`${DATA}/merlin/merlin-de.json`, "utf8")) as {
        title: string;
        cefr_level: string;
      }[]
    ).map((t) => [t.title.replace(/\.txt$/, ""), t.cefr_level]),
  );
  const fm = `${DATA}/falko-merlin/data`;
  const src = readLines(`${fm}/fm-${split}.src`);
  const m2 = readFileSync(`${fm}/fm-${split}.m2`, "utf8")
    .replace(/\r/g, "")
    .trim()
    .split("\n\n")
    .map((block) => block.split("\n").slice(1));
  if (m2.length !== src.length)
    throw new Error(`m2 has ${m2.length} sentences, src ${src.length}`);
  const lineOf = new Map<string, number>();
  src.forEach((s, i) => {
    if (!lineOf.has(s.trim())) lineOf.set(s.trim(), i);
  });
  const items: Item[] = [];
  for (const row of readLines(`${fm}/source/merlin-id-ctok-zh1.txt.${split}`)) {
    const [textId, s, t] = row.split("\t").map((x) => x.trim());
    const level = levels.get(textId);
    if (!level || !LEVELS.includes(level)) continue;
    const i = lineOf.get(s);
    if (i === undefined)
      throw new Error(`sentence not found in fm-${split}.src: ${textId}`);
    const st = s.split(" ");
    const tt = t.split(" ");
    if (!perfekt(st) && !perfekt(tt)) continue;
    const edits: Edit[] = m2[i]
      .map((l) => {
        const [span, type, cor] = l.slice(2).split("|||");
        const [a, e] = span.split(" ").map(Number);
        return {
          a,
          e,
          type,
          orig: st.slice(a, e).join(" "),
          cor: cor === "-NONE-" ? "" : cor,
        };
      })
      .filter((x) => x.type !== "noop" && !isTrivial(x));
    const ps = perfekt(st);
    const learnerPerfekt = new Set(ps ? [...ps.aux, ...ps.part] : []);
    const touchesPerfekt = (x: Edit) => {
      for (let k = x.a; k < Math.max(x.e, x.a + 1); k++)
        if (learnerPerfekt.has(k)) return true;
      return x.cor.split(" ").some(perfektWord);
    };
    const cls =
      edits.length === 0
        ? "no-error"
        : edits.some(touchesPerfekt)
          ? "perfekt-error"
          : "other-errors";
    const pt = perfekt(tt);
    const goldPerfekt = pt ? perfektForms(tt, pt) : [];
    items.push({
      line: i + 1,
      textId,
      level,
      cls,
      src: s,
      trg: t,
      learner: detokenise(s),
      edits,
      goldPerfekt,
    });
  }
  return items;
}
