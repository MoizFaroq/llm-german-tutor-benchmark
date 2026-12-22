# Correction benchmarks (v1 and v2)

Used to compare local models as German grammar checkers. Run each prompt in a fresh, clean context (e.g. `ollama run <model> --verbose`, then `/clear` between runs), at least 3 runs per model. Score: verdicts, mistakes detected, false alarms on correct sentences, correct explanations.

Answer keys checked by Claude (chat) against standard German grammar on 13 Dec 2026. Not taken from a published source.

## v1 (7 sentences: 5 mistakes, 2 correct)

Prompt:

```
You are a German teacher. An A2 learner wrote these sentences in the Perfekt. For each one, say if it is correct or incorrect, give the corrected sentence, and explain the mistake in English.
1. Ich habe gestern meinen Geburtstag gefeiert.
2. Wir haben ins Kino gegangen.
3. Sie hat Pizza zum Abendessen gegesst.
4. Wir sind letzte Woche ein Museum besucht.
5. Er ist nach Hause gefahren.
6. Ich habe um 7 Uhr aufgestanden.
7. Sie hat das Buch gelest.
```

| # | Key | Rule |
| --- | --- | --- |
| 1 | Correct | |
| 2 | Wir **sind** ins Kino gegangen. | *gehen* = movement, takes sein |
| 3 | … **gegessen**. | Irregular participle |
| 4 | Wir **haben** … besucht. | *besuchen* takes a direct object, uses haben |
| 5 | Correct | |
| 6 | Ich **bin** um 7 Uhr aufgestanden. | *aufstehen* = change of position/state, takes sein |
| 7 | … **gelesen**. | Irregular participle |

## v2 (10 sentences: 7 mistakes, 3 correct incl. traps)

Prompt:

```
You are a German teacher. An A2 learner wrote these sentences in the Perfekt. For each one, say if it is correct or incorrect, give the corrected sentence, and explain the mistake in English.
1. Sie hat ihre Freundin angeruft.
2. Er hat das Fenster aufgemacht.
3. Ich habe mit meinen Bruder telefoniert.
4. Wir haben Fußball gespielt und dann wir sind nach Hause gegangen.
5. Sie ist den ganzen Tag zu Hause geblieben.
6. Das Kind ist um 8 Uhr eingeschlaft.
7. Ich habe meine Hausaufgaben gevergessen.
8. Wir haben den Film gestern gesehen nicht.
9. Er hat mir gestern geholft.
10. Ich habe meiner Mutter Blumen gekauft.
```

| # | Key | Error type |
| --- | --- | --- |
| 1 | angerufen | Strong participle (-en), separable verb |
| 2 | Correct | Trap: separable verb done right |
| 3 | mit **meinem** Bruder | *mit* + dative |
| 4 | … und dann **sind wir** nach Hause gegangen. | Verb-second after *dann* |
| 5 | Correct | Trap: *bleiben* takes sein without movement |
| 6 | eingeschlafen | Strong participle, separable verb |
| 7 | vergessen | No ge- with inseparable prefix *ver-* |
| 8 | … gestern **nicht gesehen**. | *nicht* before the final participle |
| 9 | geholfen | Strong participle |
| 10 | Correct | Dative indirect object done right |

## Results so far (13 Dec 2026, RTX 4070 Laptop 8 GB)

| Model | Benchmark | Detected | Correct explanations | Notes |
| --- | --- | --- | --- | --- |
| gemma4:12b, thinking on | v1, 3 runs | 15/15 | 14/15 | Only model to catch #6 |
| gemma4:12b, thinking off | v1, 1 run | 5/5 | 4/5 | ~22 s |
| gemma4:12b, thinking off | v2, 1 run | 7/7 | 5/7 | Invented a rule (#7), flipped verdict on #10 |
| gemma4:12b, thinking on | v2, 1 run | 7/7 | 5/7 full, 2 partial, 0 wrong | 0 false alarms |
| gemma4:12b, thinking on, JSON (`--format json`), explanation before verdict | v2, 1 run | 7/7 | 4/7 full, 3 partial, 0 wrong | Clean single JSON |
| mistral-nemo | v1, 1 run | 4/5 | 2/5 | Invented haben/sein rule; missed #6 |
| qwen2.5:14b | v1, 1 run | 3/5 | 1/5 (+2 partial) | Called *sind … besucht* correct |

Earlier generation tests (exercise writing, not correction) also ruled out qwen2.5:7b/14b, qwen3:8b and qwen3:30b-a3b for teaching German grammar.

## gemma4:12b vs gemma4:12b-it-qat (13 Dec 2026)

Setup: Ollama 0.40.21, native `/api/chat` with `think: true`, each model's default sampling (temperature 1, top_k 64, top_p 0.95, same as `ollama run`), default 4096 context. Each run is one fresh request holding only the prompt (clean context). Each model was warmed up with a short prompt first, and only one model was loaded at a time. 3 runs per model per benchmark. All 12 runs finished normally (`done_reason: stop`, none cut off).

Grading: "detected" = mistakes marked incorrect with the right correction. "False alarms" = a correct sentence marked incorrect. An explanation is **full** if it gives the right rule, **partial** if it gives the right form but no rule or a muddled reason, and **wrong** if it states a false rule.

| Model | Benchmark | Detected | False alarms | Explanations (full / partial / wrong) | Mean time | Speed |
| --- | --- | --- | --- | --- | --- | --- |
| gemma4:12b | v1, 3 runs | 15/15 | 0/6 | 14 / 1 / 0 | 50.2 s | 30.2 tok/s |
| gemma4:12b-it-qat | v1, 3 runs | 15/15 | 0/6 | 13 / 1 / 1 | 86.3 s | 17.3 tok/s |
| gemma4:12b | v2, 3 runs | 21/21 | 0/9 | 16 / 4 / 1 | 62.1 s | 29.2 tok/s |
| gemma4:12b-it-qat | v2, 3 runs | 21/21 | 1/9 | 14 / 4 / 3 | 110.8 s | 17.1 tok/s |

Explanation errors, per run:

- **gemma4:12b.**
  - v1 run 1: #3 called *gegesst* a "spelling/vocabulary error" (partial).
  - v2 run 1: #7 invented a rule: verbs ending in *-en* "like *vergessen, lesen, sehen*" take no ge- (wrong; *gelesen*, *gesehen*).
  - v2 runs 2 and 3: #1 gave only the form, with no rule (partial, twice). #6 gave only the form (run 2) or blamed "a present tense ending" (run 3) (partial, twice).
- **gemma4:12b-it-qat.**
  - v1 run 1: #3 "you missed the 'e' in the middle" (wrong; the problem is the strong *-en* ending).
  - v1 run 2: #3 "memorize the vowel change" (partial; *essen → gegessen* has no vowel change).
  - v1 run 3: the summary tip repeats that *essen* changes its stem.
  - v2 run 1: #7 says no ge- because *vergessen* is "irregular" instead of naming the inseparable prefix *ver-* (partial).
  - v2 run 2: #1 "an + ge + ruft becomes angerufen" (partial). #6 "you likely confused it with *schlafen*" (partial; *schlafen* is strong too). #7 invented a rule: verbs starting with "unstressed v, d, b, or l" take no ge- (wrong).
  - v2 run 3: #1 calls *gerufen* the "regular" pattern (partial). #6 "the vowel changes from a to e" (wrong). #7 "no ge- in front of a verb that starts with a vowel (like v)" (wrong). #10 (correct trap) marked **Incorrect** with a wrong correction (*meine Mutter*), then took it back in the same answer. Counted as a false alarm: the verdict flipped mid-answer.
  - v2 runs 1 and 2: on trap #5 the verdict was right, but the reason was wrong: "*bleiben* describes a change of state/location". *bleiben* takes sein even though it is not a change.

Memory and speed: on the RTX 4070 Laptop (8 GB), gemma4:12b (Q4_K_M) runs 100% on the GPU (7.6 GB VRAM). gemma4:12b-it-qat (Q4_0) is smaller on disk (7.2 GB vs 8.0 GB), but Ollama reports 8.5 GB loaded and puts 28% of it on the CPU, so it is ~40% slower here. Why the QAT model needs more memory once loaded was not investigated. Its sampling parameters match; unlike gemma4:12b, it has no `draft_num_predict` setting.

Conclusion: no reason to switch. Both models found every mistake. The QAT model was slower on this GPU and explained less accurately: 3 wrong explanations on v2 vs 1, plus a flipped verdict on a correct trap sentence. With 3 runs per benchmark, the accuracy gap is small evidence. The speed gap holds in every run.

## Screening re-run of all local models (22 Dec 2026)

Earlier results for these models were single runs, or came from generation tests only. This re-run measures all six the same way as gemma4:12b above.

Setup: same as the gemma4:12b vs gemma4:12b-it-qat section: native `/api/chat`, each model's default sampling (nothing sent; parameters below), default 4096 context (confirmed by `ollama ps`), one fresh request per run holding only the prompt, warm-up first, every other model unloaded first. 3 runs per model per benchmark. Differences: Ollama 0.40.22 (was 0.40.21). Responses were streamed and joined (`stream: false` would hit Node's 300 s fetch limit on the slow models); this changes delivery, not generation. Runner: `npm run screening -- <model> [runs]` (`scripts/screening-run.ts`), raw outputs in `.debug/screening-rerun/` (git-ignored). A run over 10 minutes would have stopped the model; none came close (slowest run 186 s). All 36 runs ended with `done_reason: stop`.

Thinking was used where the model supports it (`thinking` capability in `/api/show`): **qwen3:8b and qwen3:30b-a3b, thinking on**. qwen2.5:7b, qwen2.5:14b, mistral-nemo and mistral-small3.2 do not support thinking.

Default sampling: qwen3 models temperature 0.6, top_k 20, top_p 0.95; mistral-small3.2 temperature 0.15; qwen2.5 and mistral-nemo set none (Ollama's built-in defaults).

Grading: same rules as above. Explanations are graded only for detected mistakes, so each explanation total equals the detected count. A correction must keep the meaning (*nicht gestern gesehen* was counted as a miss). For v2 #4, "*und sind dann* nach Hause gegangen" was accepted as a correction, but an explanation blaming the repeated subject ("*wir* is redundant") was graded wrong: the error is the word order after *dann*. A verdict of "Correct" followed by a correction counts as a miss. Grades are by Claude (an AI), not a human expert.

| Model | Thinking | Benchmark | Detected | False alarms | Explanations (full / partial / wrong) | Mean time | Speed | GPU / CPU (`ollama ps`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gemma4:12b (13 Dec, above) | on | v1, 3 runs | 15/15 | 0/6 | 14 / 1 / 0 | 50.2 s | 30.2 tok/s | 100% GPU |
| gemma4:12b (13 Dec, above) | on | v2, 3 runs | 21/21 | 0/9 | 16 / 4 / 1 | 62.1 s | 29.2 tok/s | 100% GPU |
| qwen3:30b-a3b | on | v1, 3 runs | 15/15 | 0/6 | 8 / 7 / 0 | 72.6 s | 29.9 tok/s | 33% GPU / 67% CPU (19 GB) |
| qwen3:30b-a3b | on | v2, 3 runs | 20/21 | 0/9 | 7 / 8 / 5 | 112.3 s | 30.3 tok/s | 33% GPU / 67% CPU (19 GB) |
| qwen3:8b | on | v1, 3 runs | 10/15 | 0/6 | 1 / 6 / 3 | 42.9 s | 43.7 tok/s | 100% GPU (5.6 GB) |
| qwen3:8b | on | v2, 3 runs | 14/21 | 0/9 | 1 / 5 / 8 | 54.7 s | 42.6 tok/s | 100% GPU (5.6 GB) |
| mistral-small3.2 | not supported | v1, 3 runs | 9/15 | 0/6 | 1 / 8 / 0 | 148.8 s | 3.9 tok/s | 35% GPU / 65% CPU (15 GB) |
| mistral-small3.2 | not supported | v2, 3 runs | 18/21 | 0/9 | 1 / 10 / 7 | 176.3 s | 4.0 tok/s | 35% GPU / 65% CPU (15 GB) |
| mistral-nemo | not supported | v1, 3 runs | 14/15 | 0/6 | 0 / 9 / 5 | 21.4 s | 20.8 tok/s | 80% GPU / 20% CPU (7.9 GB) |
| mistral-nemo | not supported | v2, 3 runs | 15/21 | 2/9 | 0 / 6 / 9 | 26.5 s | 20.8 tok/s | 80% GPU / 20% CPU (7.9 GB) |
| qwen2.5:14b | not supported | v1, 3 runs | 9/15 | 0/6 | 0 / 6 / 3 | 48.1 s | 9.9 tok/s | 62% GPU / 38% CPU (10 GB) |
| qwen2.5:14b | not supported | v2, 3 runs | 18/21 | 0/9 | 0 / 6 / 12 | 72.9 s | 10.0 tok/s | 62% GPU / 38% CPU (10 GB) |
| qwen2.5:7b | not supported | v1, 3 runs | 7/15 | 0/6 | 1 / 6 / 0 | 11.1 s | 50.1 tok/s | 100% GPU (4.8 GB) |
| qwen2.5:7b | not supported | v2, 3 runs | 21/21 | 0/9 | 0 / 10 / 11 | 15.8 s | 49.4 tok/s | 100% GPU (4.8 GB) |

Sizes are as loaded (`ollama ps`, 4096 context). Every model that does not fit in 8 GB runs partly on the CPU; tokens/s follows the GPU share, except qwen3:30b-a3b, a mixture-of-experts model with ~3B active parameters, which stays at ~30 tok/s with two thirds on the CPU. qwen3:30b-a3b v2 run 2 generated 4,302 tokens after a 183-token prompt, more than the 4096 context, and still ended with `stop` (Ollama shifts the context).

Misses, false alarms and wrong explanations, per run (partial explanations, mostly "the participle is X, not Y" with no rule, are in `.debug/screening-rerun/grading.md`):

- **qwen3:30b-a3b.**
  - v1 runs 1-3: no misses, no wrong explanations. Run 1 lists *schlafen* as a sein verb and calls *essen* regular in its summary.
  - v2 run 1: #1 marked correct while giving *angerufen* (miss). #6 "the *sch* in *schlafen* is part of the stem and must be retained" and #9 "the *h* in *geholfen* is silent" (wrong).
  - v2 run 2: #7 "verbs ending in *-en* do not take ge-" (wrong; the same invented rule as gemma4:12b v2 run 1). #8 "*nicht* must come at the end of the clause (not before *gesehen*)", contradicting its own correction (wrong). Trap #5 right verdict, reason "change of state".
  - v2 run 3: #4 "do not repeat the subject after *und*" (wrong).
- **qwen3:8b.**
  - v1 run 1: #4 adds "a misplaced time adverb" (wrong).
  - v1 run 2: #2 and #6 called correct (misses). #3 and #7 "*gegessen*/*gelesen* (with a double *n*)" (wrong).
  - v1 run 3: #2 and #6 called correct; #4 "corrected" to *Wir haben … ins Museum gegangen* (misses).
  - v2 run 1: #6 and #9 called correct (misses). #4 "without repeating the subject" (wrong).
  - v2 run 2: #1 and #6 called correct (*eingeschlaft* "is the correct past participle") (misses). #3 "after *mit* the accusative is required", #7 and #9 "ge- is only used for verbs that take haben", #8 "*nicht* must come immediately after the auxiliary" (wrong).
  - v2 run 3: #6 and #9 called correct; #8 "corrected" to *nicht gestern gesehen* (misses). #3 "*mit* requires the accusative", #4 "the subject is omitted after *dann*", #7 "*vergessen* has a regular past participle" (wrong).
- **mistral-small3.2.**
  - v1 run 1: #2 called correct; #6 called correct, "*aufstehen* is used with haben" (misses).
  - v1 runs 2 and 3 (near-identical): #2 and #6 labelled "Correct", then given the right correction and reason (misses on the verdict).
  - v2 runs 1-3: #3 *mit meinen Bruder* called correct in every run (run 3 while saying "*mit meinem Bruder* is the correct dative form"). #8 "*nicht* should come after the past participle, not before" (wrong, runs 1 and 2). #4 explained as *sein* instead of *haben* (runs 1 and 2) or "repetition of *wir* is unnecessary" (run 3) (wrong). #7 "*vergessen* already includes ge-" (wrong, runs 1 and 3).
- **mistral-nemo.**
  - v1 run 1: #6 "corrected" to the Präteritum *Ich stand um 7 Uhr auf* (miss). #2 "the Perfekt is used with haben for motion verbs like *gehen*", #4 "the motion verb *besuchen*" uses haben, #7 "forgot the *n* at the end"; #3 reprinted already corrected and called "correct … regular past participle" (wrong).
  - v1 run 3: #4 "since the action happened last week … use haben" (wrong).
  - v2 run 1: #1 reprinted as *angerufen* and called correct (miss). Traps #2 and #10 marked incorrect while saying "already correct" (2 false alarms). #3 "the definite article *mein* should be used", #4 "*sind gegangen* instead of *waren gegangen*", #6 "*einschlafen* is a regular verb" (wrong).
  - v2 run 2: #8 "corrected" to *gestern gesehen, nicht.* (miss). #3 "the possessive form is *mein Bruder*", #4 "use the past tense *gingen*", #6 "the Perfekt is not needed, *schlief* is sufficient" (wrong).
  - v2 run 3: it rewrote every sentence into a corrected form before judging it, so #1, #6, #7 and #9 were called correct (misses). #3 "already correct", #4 "don't repeat *wir* after *und*", #8 "*nicht* goes at the end of the sentence" (wrong).
- **qwen2.5:14b.**
  - v1 runs 1-3: #2 and #6 called correct in every run (misses). #4 "haben is used with most intransitive verbs" (run 1), #3 "spelled with two *s* at the end" and #4 "*besuchen* is a separable verb, prefix *be-*" (run 2) (wrong).
  - v2 run 1: #1 and #6 "separable, the prefix goes at the end of the verb", #3 "*meinen* in the accusative … direct object", #4 "*wir* is redundant", #9 "*helfen* is a separable verb" (wrong). Trap #10 reason "*kaufen* is a separable verb".
  - v2 run 2: #6 called correct; #8 "corrected" to *nicht gestern gesehen* (misses). #3 "genitive case *meinem*", #4 repeated subject, #7 and #9 "a separable verb" (wrong).
  - v2 run 3: #8 *nicht gestern gesehen* (miss). #3 "needs the accusative … *meinem*", #4 repeated subject, #9 "*helfen* is written as *gehalfen*" (wrong).
- **qwen2.5:7b.**
  - v1 runs 1-3: #6 called correct in every run, #2 in runs 1 and 2, #3 in run 1, #4 kept *sind* in runs 2 and 3 (misses). No wrong rule, but most explanations are empty ("should be *besucht* instead of *besucht*").
  - v2 run 1: #1 and #6 "an unseparable verb", #4 "use Präteritum", #8 "correct form: *nicht gesehen gestern*", #9 "*helfen* is separable, prefix *hilf-*" (wrong). Trap #5 reason "*bleiben* is separable".
  - v2 run 2: #3 "because *Bruder* is singular", #4 "*gegangen* should not be preceded by *wir*", #8 summary gives *nicht gesehen gestern* (wrong).
  - v2 run 3: #3 "*Bruder* in the plural form", #4 "in Perfekt we don't repeat the auxiliary", #9 "the participle of *helfen* is *gehoffen*" (wrong).

Conclusion: the earlier screening holds; none of the six should replace gemma4:12b. qwen3:30b-a3b came closest: 15/15 and 20/21 found with no false alarms, and no wrong explanation on v1. But 5 wrong explanations on v2 vs gemma's 1, and it is slower here (72-112 s vs 50-62 s) because two thirds of it runs on the CPU. Every other model missed mistakes the learner must hear about (*haben … gegangen* and *habe … aufgestanden* called correct by qwen3:8b, qwen2.5:14b, qwen2.5:7b and mistral-small3.2 in most runs; *mit meinen Bruder* by mistral-small3.2 in every run) and taught wrong German often (5-12 wrong explanations on v2). Thinking alone does not explain gemma's lead: qwen3:8b had thinking on and was among the weakest. Fast models (qwen2.5:7b 11-16 s, mistral-nemo 21-27 s) are not usable as checkers at this accuracy. mistral-small3.2 is too slow on this GPU anyway (~150-180 s per run, 4 tok/s). With 3 runs per benchmark and one grader, the order among the weaker models is small evidence. The gap to gemma4:12b and qwen3:30b-a3b is clear in every run.
