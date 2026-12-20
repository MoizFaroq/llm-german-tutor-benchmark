# Benchmark v3: gemma4:12b as a checker on real learner sentences (plan)

> Method plan written during development (December 2026) by the AI coding assistant (Claude Code) working under the author's direction; "I" in this file is that assistant. File paths refer to the original app repository: `benchmarks/v3/` is `data/` and `results/` here, `scripts/benchmark-v3-*.ts` is `src/benchmark/*.ts`.

Status: **approved and run** (13 Dec 2026): scope A1-B1 with A1/A2 reported separately; the one-line "free" item type; explanations rated by an A2 learner (clarity) and Claude chat (grammar), not by me. What changed while doing it is at the end. Results: `benchmarks/v3/results.md`.

## Question

How well does the app's current check (gemma4:12b, the current check prompt, thinking on) judge real A1/A2 learner sentences that use the Perfekt?
- Verdict accuracy: is "correct/incorrect" right?
- Error detection: when the Perfekt (auxiliary or participle) is wrong, does the check find and fix it?
- False alarms: when the sentence, or its Perfekt, is right, does the check call it wrong?
- Explanation quality: do the explanations name the real mistake and give a correct reason? This is judged by hand on a sample.

## Data

- **Falko-MERLIN GEC, test split only** (`.data/datasets/falko-merlin/data/fm-test.*`, Boyd 2018, CC BY-SA 4.0). Train and dev are never used for scoring.
- CEFR level: each MERLIN sentence's text ID (`source/merlin-id-ctok-zh1.txt.test`) is matched to the `title` field of `.data/datasets/merlin/merlin-de.json`. Falko sentences have no level and are left out.
- Gold: the corrected sentence (`.trg`) and the typed edits (`.m2`, ERRANT-style: `R:SPELL`, `M:AUX`, `R:VERB:FORM`, ...).

### Selecting sentences

1. Level A1 or A2 (see the size problem below).
2. **Contains a Perfekt**: in the learner's sentence or in the corrected one, a present-tense form of haben or sein (habe, hast, hat, haben, habt, bin, bist, ist, sind, seid) and a participle-like word. That word is lowercase (German nouns are capitalised), not after "zu", not on a short stop list of adjectives ("bereit", "verheiratet", ...), and is one of:
   - ge-...-t/-en
   - separable prefix + ge-..., but not an infinitive like "weitergeben"
   - -iert, with a form of haben in the sentence (after "bin", "motiviert" is an adjective), or "passiert"
   - be-/ver-/er-/ent-/zer-/emp-/miss- + ...-t
   - a known irregular participle with such a prefix ("bekommen", "verstanden", ...). Other -en words with these prefixes look like infinitives ("kann ich euch besuchen").

   **Built on the dev split.** The first version matched 67 dev sentences (A1-B1). I read them all: 12 were not Perfekt sentences (infinitives after a modal verb, "ersten", "motiviert"), so precision was 82%. The rule above fixes those: 55 dev sentences, all real Perfekt. Since it was tuned on dev, precision on test will be lower, so I read every selected test sentence and drop any that are not Perfekt (reported). Recall is unknown: badly misspelt participles ("gesehe") are missed. The rule is frozen before the selection is built.
3. Each selected sentence gets one class from the gold edits. Case-only and punctuation-only edits are ignored, as the app ignores capitals and a missing full stop:
   - **perfekt-error**: a gold edit overlaps the learner's auxiliary or participle, or its correction contains one (e.g. `M:AUX`, `gehort -> gehört`, `bis -> bist`, the auxiliary in the wrong place). In messy sentences a large rewrite can put a sentence here by accident; the hand reading above catches those.
   - **other-errors**: the Perfekt is right, other words are wrong (articles, spelling, ...). This class measures false alarms on the Perfekt.
   - **no-error**: no gold edits apart from case or punctuation. This class measures false alarms on the whole sentence.

### The size problem (your decision)

Falko-MERLIN has few A1/A2 sentences. Counts in the **test** split with the rule above (counts only):

| Level | Sentences | With a Perfekt | perfekt-error | other-errors | no-error |
|---|---|---|---|---|---|
| A1 | 15 | 1 | 1 | 0 | 0 |
| A2 | 239 | 21 | 11 | 6 | 4 |
| B1 | 428 | 72 | 34 | 26 | 12 |
| **A1+A2** | | **22** | **12** | **6** | **4** |
| **A1-B1** | | **94** | **46** | **32** | **16** |

With A1/A2 only, one wrong check moves a class score by 8-25 points, so the results would be anecdotes rather than numbers. Options:

- **(a) A1/A2 only**, as you asked: 22 sentences. Cheap (~40 min for 3 runs), but too small to measure false alarms (4 error-free sentences, 6 with a correct Perfekt and other errors).
- **(b) A1-B1, A1/A2 reported separately (recommended).** 94 sentences. B1 learners still make Perfekt mistakes (34 sentences), and the Perfekt is A2 grammar, so the check should handle them. ~2.5-3 h for 3 runs.
- (c) Later: the full MERLIN corpus has ~300 A2 texts with its own corrections ("target hypotheses"), far more A2 sentences. But it is a new download with a different correction standard, so it would be a separate benchmark.

## What is run

- **The app's check prompt, unchanged**: `CHECK_INTRO`, `CHECK_INSTRUCTIONS`, the JSON schema, thinking on (`AI_REASONING_EFFORT_CHECK` unset), `AI_CHECK_MAX_TOKENS` 2500, the same retry with thinking off when cut off (labelled "quick").
  - To share the text and not copy it, I move these constants and the model call out of `app/api/ai/route.ts` into `lib/` (no change in behaviour; typecheck, build and `npm test` must pass).
- **One adaptation, because there is no exercise.** The prompt only knows "translate" and "fill" items, and a learner's free sentence has neither an English source nor a verb in brackets. The benchmark adds one item type and one line, used only by the benchmark:
  > - "free" sentences: the learner wrote this German sentence on their own, with no exercise. Judge whether it is correct German.

  Item: `{ id, type: "free", learner_answer }`. No verb facts are given, since they would tell the model which verb to look at.
- The app's own code guard is applied as in the app: a sentence that differs from the correction only in capitals is marked correct. Results are reported with and without the guard.
- One sentence per request, as the app checks one answer at a time. Model warmed first, 3 runs, nothing else on the GPU.
- Pilot before the test run: 5 **dev** sentences, 1 run, to debug the script. Not scored.

## Scoring

Automatic, per run, then the mean and spread over the 3 runs:

| Metric | Definition |
|---|---|
| Verdict accuracy | verdict "incorrect" if and only if the gold has a non-trivial edit. Confusion matrix per class and per level. |
| Perfekt error detection (recall) | perfekt-error sentences where the verdict is "incorrect" **and** the model's correction contains the gold auxiliary and participle (case-insensitive). Also reported: the verdict alone. |
| Sentence false alarms | no-error sentences marked incorrect. |
| Perfekt false alarms | other-errors and no-error sentences where the model's correction changes the auxiliary or participle (gold forms missing). Every hit is read by hand: rewriting with another verb can be fine. |
| Other errors found | other-errors sentences marked incorrect (not the focus, reported for context). |
| Consistency | items with the same verdict in all 3 runs. |
| Time and cut-offs | per check, and by sentence length. Long B1 sentences may hit the token cap; that is a finding, not a reason to drop them. |

Caveats, written next to the results:
- Each gold correction is one annotator's minimal correction, and other corrections can be right too. So every automatic "miss" or "false alarm" on the Perfekt is checked by hand.
- The Falko-MERLIN data has been public since 2018, so gemma4 may have seen it in training.
- "Sentences" are as segmented in the corpus: some include letter headers ("Sehr geehrte Damen und Herren ...").

## Explanation quality (for your review)

A sample of **30** checks, from run 1, for you to rate:
- all perfekt-error sentences (up to 20)
- 5 other-errors sentences
- 5 no-error sentences, or all of them if fewer

Each row shows the learner's sentence, the gold correction and edits, and the model's verdict, correction and explanation. The rating columns:

- **Names the real Perfekt mistake** (yes / partly / no / n.a.)
- **Reason is correct** (yes / no / none given)
- **Invents a mistake or rule** (yes / no)
- **Simple English** (yes / no)

I fill in a first pass, marked as mine, and you correct it. Only your ratings count.

## Outputs

- `scripts/benchmark-v3-select.ts`: selection; writes `benchmarks/v3/selection.json` (test line number, MERLIN text ID, level, class, learner sentence, gold sentence, edits).
- `scripts/benchmark-v3-run.ts`: runs the checks; writes the raw results to `benchmarks/v3/runs/run-<n>.json`.
- `scripts/benchmark-v3-score.ts`: scoring; writes `benchmarks/v3/results.md` (tables) and `benchmarks/v3/review-sample.md` (the 30 rows to rate).
- `benchmarks/v3/README.md`: method, attribution (Boyd 2018; Boyd et al. 2014), licence (CC BY-SA 4.0 for everything in `benchmarks/v3/` built from the corpus).
- `review.md`: the full results and every explanation (git-ignored).
- Committed on branch `benchmark-v3`. The corpus sentences in `benchmarks/v3/` are public data under CC BY-SA, so this is allowed with attribution. They contain no data from our two learners.

## Done when

- The scores above exist for 3 runs. The hand-checked misses and false alarms are corrected.
- The 30-item explanation sample is ready for your ratings.
- The results are in `benchmarks/v3/results.md` and `review.md`, and CLAUDE.md is updated (benchmark v3 done, finding 17).
- typecheck, build and `npm test` pass.

## Questions before running

1. Scope: **(a) A1/A2 only (22 sentences)** or **(b) A1-B1 with A1/A2 reported separately (94, recommended)**?
2. Is the one-line "free" item type acceptable as "our current check prompt"? The alternative is to wrap each sentence as a fake exercise, which would change more of the prompt.

## Changes while doing it (13 Dec 2026)

- **Hand reading of the test selection** (before any model run on test): of 94 matched sentences, 12 are not Perfekt sentences (precision 87%, against 100% on dev where the rule was tuned: mostly "gespannt" as an adjective and present-tense verbs next to a copula "ist"). They are excluded. 8 were reclassified (the gold edit was a copula, a reflexive pronoun or clause structure, not the Perfekt; or an apostrophe only). In 1 the gold misses a Perfekt error ("gearbeit"), so its gold form was completed. All in `benchmarks/v3/hand-labels.json`. Final: **A2 20 sentences (9 / 7 / 4), B1 62 (24 / 28 / 10), A1 none** (its only sentence had no Perfekt).
- **Gold Perfekt forms** pair each participle with its own auxiliary (the one right after it, else the nearest before it), so copulas in other clauses are not counted. Scoring only; the selection did not change.
- **Prompt and model call moved** from `app/api/ai/route.ts` to `lib/checkPrompt.ts` and `lib/aiClient.ts`, word for word (checked by comparing the lines); the benchmark imports them.
- **Pilot** (5 dev sentences): the scripts worked; 28-71 s per sentence.
- **Failed checks** (no valid answer after the retries) count as a wrong verdict and a missed Perfekt error: the app would show the learner no check. They happened on very long sentences, whose correction is longer than the app's 300-character limit.
- **Punctuation**: the gold and this benchmark ignore case-only and punctuation edits, but the app's prompt does not tell the model to ignore commas. An error-free sentence marked incorrect only for commas is reported separately, not as a false alarm.
