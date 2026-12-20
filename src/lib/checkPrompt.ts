import { z } from "zod";
import { CheckResultSchema, EXERCISE_COUNT } from "./schemas";

// The check prompt, its JSON schema and the capital-letter helpers, shared by
// the original app and the benchmark scripts (src/benchmark/*.ts).

// The check call can have two jobs, answered in one request:
// - checks: full checks for translate exercises (and any fill exercise
//   without an answer key). Field order id, explanation, verdict, correction.
// - explanations: for fill answers the answer key already marked incorrect,
//   the model only explains the mistake.
// Only the lists that are needed are put in the schema and the prompt: the
// model thinks longer when it has to read instructions it does not need.
export const checkItemJsonSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    explanation: { type: "string" },
    verdict: { type: "string", enum: ["correct", "incorrect"] },
    correction: { type: "string" },
  },
  required: ["id", "explanation", "verdict", "correction"],
  additionalProperties: false,
};

export const explanationItemJsonSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    explanation: { type: "string" },
  },
  required: ["id", "explanation"],
  additionalProperties: false,
};

export function checkJsonSchema(hasCheck: boolean, hasExplain: boolean) {
  const properties: Record<string, object> = {};
  if (hasCheck)
    properties.checks = { type: "array", items: checkItemJsonSchema };
  if (hasExplain)
    properties.explanations = {
      type: "array",
      items: explanationItemJsonSchema,
    };
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}

export const AiCheckResponseSchema = z.object({
  checks: z.array(CheckResultSchema).max(EXERCISE_COUNT).default([]),
  explanations: z
    .array(
      z.object({
        id: CheckResultSchema.shape.id,
        explanation: CheckResultSchema.shape.explanation,
      }),
    )
    .max(EXERCISE_COUNT)
    .default([]),
});

export const CHECK_INTRO = `You are a friendly German teacher helping A2 learners with Perfekt exercises.`;

export const CHECK_INSTRUCTIONS = `- "translate" exercises: the learner writes a full German sentence. Judge whether it is a correct German translation using the Perfekt of the verb in brackets at the end of the exercise (facts about it are in target_verb). Accept any natural, grammatically correct translation with that verb, not only one wording. If the learner used a different verb, the answer is incorrect even if it is good German: say that the exercise asks for the verb in brackets.
- "fill" exercises: the learner types only the missing words, in order (e.g. "sind gefahren"). Judge whether these words correctly complete the sentence.
Errors in the auxiliary (haben/sein), the participle, word order, verb conjugation, case or spelling make the answer incorrect. An empty answer is incorrect.
Ignore capital letters when judging, and do not mention them: they are checked separately. A missing final full stop does not make the answer incorrect. The correction must still use correct spelling, including capital letters.
For each one return in "checks":
- id: the exercise id
- explanation: 1-3 short sentences in simple English. Say what is right or what is wrong. For each grammar mistake give the reason behind the rule, not only the correct form (for example: "reisen is a movement from one place to another, so it takes sein"). If verb_reasons is given, the auxiliary or participle is wrong: use those reasons. If part of the sentence is missing, the answer is incorrect: just say what is missing, no rule is needed for that.
- verdict: "correct" or "incorrect"
- correction: the complete, correct German sentence, using the verb from the brackets (do not copy the brackets). If the answer was correct, give the learner's sentence with any small slips fixed.`;

export const EXPLAIN_INSTRUCTIONS = `These are fill-in answers that the answer key has already marked incorrect. The answer key is always right. Each item gives the learner's answer, the correct answer, the correct sentence, the differences the app found, the reasons for the rules behind them, and facts about the verb (auxiliary, participle, whether it is separable, whether the participle is irregular).
For each one return in "explanations":
- id: the exercise id
- explanation: 1-3 short sentences in simple English. Say what is wrong and always give the reason behind the rule, not only the correct form (for example: "reisen is a movement from one place to another, so it takes sein"). Take the reasons from "reasons". Explain only the differences listed: do not comment on parts of the answer that are right. Never contradict the verb facts.
- The app explains the usual mistakes itself, so these are unusual ones: often a misspelling, a wrong vowel or two mistakes in one word. Describe exactly what differs from the correct form; do not call it "the regular pattern" unless the learner's participle really is ge- + stem + -t.
- Explain only the verb forms. Do not comment on missing or extra words or on capital letters: those are handled separately.`;

/** System prompt with only the sections the request needs. */
export function buildCheckSystem(
  hasCheck: boolean,
  hasExplain: boolean,
): string {
  const parts = [CHECK_INTRO];
  if (hasCheck && hasExplain) {
    parts.push(
      `You get a JSON object with two lists, "check" and "explain". Handle both and return one object with "checks" and "explanations".`,
      `1. "check": exercises you must correct.\n${CHECK_INSTRUCTIONS}`,
      `2. "explain": ${EXPLAIN_INSTRUCTIONS}`,
    );
  } else if (hasCheck) {
    parts.push(
      `You get a JSON object with a "check" list of exercises you must correct. Return one object with "checks".`,
      CHECK_INSTRUCTIONS,
    );
  } else {
    parts.push(
      `You get a JSON object with an "explain" list. Return one object with "explanations".`,
      EXPLAIN_INSTRUCTIONS,
    );
  }
  parts.push(`Return exactly one entry for every item, with the same ids.`);
  return parts.join("\n\n");
}

// Capital letters and word counts are judged in code, not by the AI: asked
// to, the model rambled, contradicted itself and copied prompt examples.

/** Words of an answer without trailing punctuation. */
export function answerWords(s: string): string[] {
  return s
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/[.!?,;:]+$/, ""))
    .filter(Boolean);
}

export interface CapitalDiffs {
  /** Correct spellings of words the learner capitalised wrongly ("hast"). */
  tooBig: string[];
  /** Correct spellings of words that need a capital ("Freund"). */
  tooSmall: string[];
}

/**
 * Compare an answer with the correct sentence word by word. Returns the words
 * that differ only in capital letters, or null if anything else differs.
 */
export function capitalDiffs(
  answer: string,
  target: string,
): CapitalDiffs | null {
  const a = answerWords(answer);
  const t = answerWords(target);
  if (a.length !== t.length) return null;
  const diffs: CapitalDiffs = { tooBig: [], tooSmall: [] };
  for (const [i, w] of a.entries()) {
    if (w.toLowerCase() !== t[i].toLowerCase()) return null;
    if (w !== t[i])
      (t[i][0] === t[i][0].toLowerCase() ? diffs.tooBig : diffs.tooSmall).push(
        t[i],
      );
  }
  return diffs;
}

export function describeCapitals({ tooBig, tooSmall }: CapitalDiffs): string {
  const quote = (ws: string[]) => ws.map((w) => `"${w}"`).join(" and ");
  const parts = [
    ...(tooBig.length ? [`write ${quote(tooBig)} with a small letter`] : []),
    ...(tooSmall.length
      ? [`write ${quote(tooSmall)} with a capital letter`]
      : []),
  ];
  if (parts.length === 0) return "";
  const n = tooBig.length + tooSmall.length;
  return ` Watch the capital letter${n > 1 ? "s" : ""}: ${parts.join(", and ")}. In German only nouns and the first word of a sentence start with a capital.`;
}

/**
 * The verdict part of the app's capital guard (applyCapitalGuard in the route):
 * if the learner's sentence equals the correction except for capital letters,
 * it counts as correct.
 */
export function applyCapitalGuardText(
  learner: string,
  verdict: "correct" | "incorrect",
  correction: string,
): "correct" | "incorrect" {
  return capitalDiffs(learner, correction) ? "correct" : verdict;
}
