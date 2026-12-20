# Benchmark v3 on OpenRouter: three cloud models vs gemma4:12b

14 Dec 2026. The same 82 real learner sentences as benchmark v3 (Falko-MERLIN test split, 20 A2 + 62 B1, each with a Perfekt; method in `docs/method.md`), checked by three models on OpenRouter with exactly the app's check prompt, JSON schema, validation, 2,500-token cap, thinking-off retry and capital guard, and scored with the same script and the same hand-check rules. Only the system prompt and the public corpus sentence were sent.

## Read this first

- **Claude Opus 5.5 has only 1 run** (budget), the others 3. Its numbers have no run-to-run spread and are the least certain in the table.
- **The sample is small.** One sentence is 1.2 points of "all" accuracy and 5 points at A2. Differences of 1-3 points between models (93-95% verdict accuracy) are one or two sentences per run: **not a real ranking**.
- **Not exactly the same settings for Opus:** no OpenRouter endpoint of Opus 5.5 accepts `temperature`, so it was left out (model default). Everything else, gemma's included, ran at temperature 0 with reasoning effort "medium" (gemma: Ollama's default thinking).
- **The free model often ran out of thinking room:** 48/246 of its checks hit the 2,500-token cap (set for gemma) and were answered with thinking off.
- **Times are not comparable as hardware.** gemma ran on the laptop GPU (RTX 4070 Laptop, 8 GB); the cloud times include the network and depend on the provider's load at the time.
- Free sentences are harder than the app's fill and translate questions; all these numbers may understate accuracy in the app. The corpus has been public since 2018, so any model may have seen it.
- Hand judgments (`hand-check.json` in each model folder) are one person's (Claude Code's) reading against the gold; borderline cases are noted there and in each `notes.md`.

## Models and settings

| Model | Why chosen | Provider used | Price per 1M tokens (in / out) |
|---|---|---|---|
| `gemma4:12b` | the app's model (benchmark v3) | local Ollama | free (local GPU) |
| `anthropic/claude-opus-5.5` | top paid model within the $5 limit | Claude Platform on AWS (82/82) | $4 / $20 |
| `deepseek/deepseek-v4-pro-0813` | strong open-weights model | Baidu, fp8 (246/246) | $0.55 / $1.65 (cap: $1.04 / $2.08) |
| `nvidia/nemotron-3.5-super-vl:free` | free model (open weights, 120B total, 12B active) | Nvidia (free endpoint) | $0 |

Every request required a provider that supports structured output (`provider.require_parameters`) and set a maximum price, so no request could go to a more expensive endpoint. Real costs come from OpenRouter's usage report for every call; the key's own spend counter agrees ($1.42 in total).

## Results

<!-- table:start -->
| Model | `gemma4:12b` | `anthropic/claude-opus-5.5` | `deepseek/deepseek-v4-pro-0813` | `nvidia/nemotron-3.5-super-vl:free` |
|---|---|---|---|---|
| Runs (checks) | 3 (246) | 1 (82) | 3 (246) | 3 (246) |
| Verdict accuracy, all | 93% (229/246) | 95% (78/82) | 94% (232/246) | 94% (232/246) |
| Verdict accuracy, A2 | 90% (54/60) | 95% (19/20) | 93% (56/60) | 90% (54/60) |
| Verdict accuracy, B1 | 94% (175/186) | 95% (59/62) | 95% (176/186) | 96% (178/186) |
| Perfekt errors found and fixed | 90% (89/99) | 94% (31/33) | 93% (92/99) | 87% (86/99) |
| Perfekt errors: verdict incorrect | 97% (96/99) | 97% (32/33) | 96% (95/99) | 97% (96/99) |
| Other errors: verdict incorrect | 92% (97/105) | 97% (34/35) | 94% (99/105) | 98% (103/105) |
| Sentence false alarms (error-free called wrong) | 7% (3/42) | 7% (1/14) | 7% (3/42) | 19% (8/42) |
| Error-free flagged only for punctuation | 7% (3/42) | 0% (0/14) | 2% (1/42) | 2% (1/42) |
| Perfekt false alarms (correct Perfekt changed) | 0% (0/144) | 0% (0/48) | 1% (1/144) | 1% (1/146) |
| Same verdict in every run | 79/82 | – (1 run) | 74/82 | 79/82 |
| Failed checks (no answer) | 6/246 | 2/82 | 6/246 | 4/246 |
| Quick checks (cut off, retried without thinking) | 21/246 | 0/82 | 2/246 | 48/246 |
| Time per check: mean / median | 41.6 s / 32.5 s | 6.9 s / 6.2 s | 12.1 s / 9.6 s | 17.5 s / 16.0 s |
| Real cost per check | $0 (local GPU) | $0.0140 | $0.00112 | $0 |
| Real cost, all checks | $0 | $1.1469 | $0.2746 | $0 |
| Correct verdicts per $1 | no API cost | 68 | 845 | no API cost |
| Perfekt errors found and fixed per $1 | no API cost | 27 | 335 | no API cost |

Percentages are over all checks of all runs (summed). Every automatic Perfekt miss, Perfekt change and false alarm was judged by hand.
<!-- table:end -->

### Accuracy per dollar

"Correct verdicts per $1" is the number of right verdicts (after the capital guard, failed checks counted as wrong) divided by the real cost of all checks. For 1,000 checks at these rates: Opus about $14, DeepSeek about $1.10. On these sentences DeepSeek gave about 12 times as many correct verdicts per dollar as Opus, at a similar accuracy. gemma and the free model have no API cost; gemma's real cost is the laptop's electricity and 42 s per check of GPU time, which this table does not count.

### Cost: estimate vs real

| Model | Estimated per check | Real per check | Real total | Stop rule |
|---|---|---|---|---|
| Claude Opus 5.5 | $0.0328 | $0.0140 | $1.15 (82 checks) | passed after 10 checks ($0.0152) |
| DeepSeek V4 Pro | $0.00385 | $0.00112 | $0.27 (246 checks) | passed after 10 checks ($0.00118) |
| Nemotron 3.5 Super (free) | $0 | $0 | $0 (298 calls incl. retries) | – |

Total spent: $1.42 of the key's $5 limit. Both paid models used fewer output tokens than estimated (mean thinking per check: Opus about 270 tokens, DeepSeek about 480; gemma used about 1,060 tokens in all, Nemotron about 1,630 of thinking).

## What this shows

- **On verdicts the four models are close** (93-95%). On this sample the free sentence check does not separate them; gemma4:12b is level with models many times its size.
- **Finding and fixing the Perfekt error:** Opus 94% (1 run), DeepSeek 93%, gemma 90%, Nemotron 87%. gemma's misses are a missing auxiliary at the end of a wo-clause (line 2212, every run) and a sentence it rewrote to another meaning (1732); all three cloud models fixed 2212 in every run.
- **False alarms are where the free model is weaker:** it called 8/42 error-free checks wrong (19%), the others 3/42 or 1/14 (7%). Its high "other errors" score (98%) partly comes from calling more sentences wrong.
- **Shared failures are the app's, not the model's:** every model failed the two sentences over 40 words, because their corrections exceed the app's 300-character limit; every model called the informal ellipsis "dann nach Hause zurück" (line 2210) a missing verb.
- **Speed:** Opus 6.9 s, DeepSeek 12.1 s, Nemotron 17.5 s per check vs 41.6 s for gemma on the laptop; no quick checks for Opus, 2 for DeepSeek, 21 for gemma, 48 for Nemotron.
- **Stability:** DeepSeek changed its verdict across runs on 8 sentences (gemma and Nemotron: 3), even at temperature 0.
- For phase 7 (cloud fallback when the laptop is off), DeepSeek V4 Pro looks like the best value on this sample: about $0.001 per check, accuracy level with Opus. Opus is fastest but 12 times dearer. This is one small benchmark; confirm on the app's own fill and translate checks before choosing.

## Files

- `results/v3-cloud/<model>/runs/run-N.json`: every check with explanation, correction, time, tokens, real cost and provider.
- `results/v3-cloud/<model>/results.md`, `hand-check.json`, `to-hand-check.md`, `notes.md`, `scores.json`: per-model scores, hand judgments and notes.
- Reproduce: `npm run run:openrouter -- <model> data/selection.json <out>/runs <runs> <expected-usd-per-check> <budget-usd>` (needs `OPENROUTER_API_KEY` in `.env.local`, which is git-ignored), then `npm run score -- data/selection.json <out>/runs <out> --no-sample` and `npm run compare -- benchmarks/v3/openrouter-comparison.md benchmarks/v3 <out dirs>`.
- The learner sentences are from Falko-MERLIN (Boyd 2018) and MERLIN (Boyd et al. 2014), CC BY-SA 4.0; see `data/README.md`.
