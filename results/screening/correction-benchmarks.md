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
