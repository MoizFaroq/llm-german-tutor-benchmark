import { z } from "zod";

export const EXERCISE_COUNT = 5;

// ---------- Generate step ----------

export const ExerciseSchema = z.object({
  id: z.number().int().min(1).max(EXERCISE_COUNT),
  type: z.enum(["fill", "translate"]),
  // fill: German sentence with "___" gaps plus the infinitive in brackets.
  // translate: an English sentence to translate into German (Perfekt).
  prompt: z.string().min(1).max(300),
});

export const GenerateResponseSchema = z.object({
  exercises: z.array(ExerciseSchema).length(EXERCISE_COUNT),
});

export type Exercise = z.infer<typeof ExerciseSchema>;

// ---------- Check step ----------

// Field order matters: the model writes its explanation before deciding the
// verdict and writing the correction. JSON Schema output keeps this order.
export const CheckResultSchema = z.object({
  id: z.number().int().min(1).max(EXERCISE_COUNT),
  explanation: z.string().min(1).max(1000),
  verdict: z.enum(["correct", "incorrect"]),
  correction: z.string().min(1).max(300),
});

export type CheckResult = z.infer<typeof CheckResultSchema>;

// The check response is streamed as newline-delimited JSON (NDJSON), one
// message per line:
// 1. "key": fill answers graded by the answer key, sent at once. A wrong fill
//    answer has no explanation yet (it comes from the AI).
// 2. "ai": results from the AI call, when it finishes: full results for
//    translate exercises and explanations for wrong fill answers. Omitted
//    if nothing needed the AI. quick is true when the answer came from the
//    thinking-off fallback (less detailed, may be less precise).
// or "error" if the AI call failed after the key results were sent.
export const KeyResultSchema = CheckResultSchema.extend({
  explanation: CheckResultSchema.shape.explanation.nullable(),
});
export type KeyResult = z.infer<typeof KeyResultSchema>;

export const CheckStreamMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("key"), results: z.array(KeyResultSchema).max(EXERCISE_COUNT) }),
  z.object({ type: z.literal("ai"), quick: z.boolean(), results: z.array(CheckResultSchema).max(EXERCISE_COUNT) }),
  z.object({ type: z.literal("error"), error: z.string() }),
]);
export type CheckStreamMessage = z.infer<typeof CheckStreamMessageSchema>;

// ---------- Levels: writing the next questions ----------

// What the browser asks for (see lib/levels.ts). The server checks the verb
// against the verb bank and picks the subject.
export const QuestionSpecSchema = z.object({
  type: z.enum(["fill", "translate"]),
  verb: z.string().min(1).max(40),
});

export type QuestionSpec = z.infer<typeof QuestionSpecSchema>;

// The questions, in the order of the specs, each with the subject it uses
// (needed to grade translations at once).
export const NextResponseSchema = z.object({
  questions: z
    .array(z.object({ prompt: z.string().min(1).max(300), subject: z.string().min(1).max(20) }))
    .min(1)
    .max(EXERCISE_COUNT),
});

// ---------- Requests to our API route ----------

export const ApiRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("generate") }),
  z.object({
    action: z.literal("next"),
    questions: z.array(QuestionSpecSchema).min(1).max(EXERCISE_COUNT),
  }),
  // Questions handed out by "next" but not shown (the branch not taken). The
  // server takes back only questions it handed out itself.
  z.object({
    action: z.literal("giveBack"),
    prompts: z.array(z.string().min(1).max(300)).min(1).max(EXERCISE_COUNT),
  }),
  // 1-5 exercises: the practice set sends 5, the levels page sends 1.
  z.object({
    action: z.literal("check"),
    exercises: z.array(ExerciseSchema).min(1).max(EXERCISE_COUNT),
    answers: z.array(z.string().max(300)).min(1).max(EXERCISE_COUNT),
  }),
]);
