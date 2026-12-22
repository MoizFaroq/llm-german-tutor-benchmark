# LLM German Tutor Benchmark

Can a small language model running on an ordinary laptop act as a reliable German grammar tutor? This repository holds the evaluation behind a local German-learning app built with [Ollama](https://ollama.com): the selected learner sentences, the benchmark code, every model output, and the scores.

**Short answer:** on 82 real learner sentences, a 12B model on an 8 GB laptop GPU (`gemma4:12b`) gave the right error verdict about **93%** of the time, within one or two sentences of three cloud models (93–95%). But detecting an error and explaining it are different skills: in a sample of 29 rated explanations, **21 (72%)** were fully correct, and every flawed explanation came with a *correct* verdict.

> Status: a small, single-author study (December 2026). Read [Limits](#limits) before citing any number.

## Key insight: detecting ≠ explaining

The model is much better at deciding *whether* a sentence is wrong than at saying *why*.

- **Benchmark v3 (82 real sentences):** of 30 sampled explanations (one could not be checked), 21 were fully correct, 7 partly correct and 1 wrong. **All 8 flawed explanations belonged to checks where the verdict ("incorrect") was right.** Typical failures: the correction is right but the main mistake is not explained; an explanation contradicts itself ("'gehört' should be 'gehört'"); or a fix changes what the learner meant.
- **Screening tests (hand-written sentences):** `gemma4:12b` found 36 of 36 planted mistakes over 6 runs but gave a fully correct rule for 30 of 36; once it invented a rule ("verbs ending in *-en* take no *ge-*").

A correct output does not certify the stated reasoning behind it. For a tutor this matters directly, because a wrong rule is taught to the learner. It also connects to a central question in AI safety: if we monitor models through the reasoning they write down (chain-of-thought monitoring), we need evidence that the written reasoning reflects what actually produced the answer. Here the user-facing explanation is a post-hoc rationale, and it is often unfaithful to an answer that is itself correct.

What this study does **not** show: the hidden thinking traces were not saved or analysed, so this is about explanations shown to the learner, not about the model's internal chain of thought. Testing whether the thinking trace and the final explanation agree is future work.

## Setup

| Item | Value |
|---|---|
| Local model | `gemma4:12b` (Q4_K_M) through Ollama's OpenAI-compatible API, thinking on, default 4,096-token context |
| Hardware | Laptop with an NVIDIA RTX 4070 Laptop GPU (8 GB VRAM), 32 GB RAM; the model runs 100% on the GPU |
| Cloud models (via [OpenRouter](https://openrouter.ai)) | `anthropic/claude-opus-5.5` (1 run), `deepseek/deepseek-v4-pro-0813` (3 runs), `nvidia/nemotron-3.5-super-vl:free` (3 runs) |
| Prompt | The app's own check prompt and JSON schema, unchanged (`src/lib/checkPrompt.ts`; the exact system prompt sent is saved next to every run as `system-prompt.txt`) |
| Settings | Temperature 0 where the provider allows it (Opus accepts none); token cap 2,500 per check; a check cut off by the cap is retried once with thinking off ("quick check") |
| Code | TypeScript on Node.js ≥ 22.18 (uses Node's built-in type stripping); dependencies: `openai`, `zod` |

## Data

82 sentences written by real learners of German, from the test split of the **Falko-MERLIN GEC corpus** (Boyd, 2018; MERLIN part, Boyd et al., 2014), each containing a Perfekt (present perfect) construction:

| Level | Perfekt error | Other errors only | Error-free | Total |
|---|---|---|---|---|
| A2 | 9 | 7 | 4 | 20 |
| B1 | 24 | 28 | 10 | 62 |
| All | 33 | 35 | 14 | 82 |

Selection: a rule (tuned on the dev split, then frozen) found 94 test sentences; each was read by hand before any model ran, and 12 that were not Perfekt sentences were removed. No A1 sentence qualified. Details: [`docs/method.md`](docs/method.md).

**Licence:** the corpora are CC BY-SA 4.0. Only the 82 selected sentence pairs are included here, with attribution; the full corpora are linked, not uploaded. See [`data/README.md`](data/README.md).

## Method

Each sentence is sent on its own, as a free sentence written by a learner, and the model returns a verdict (`correct` / `incorrect`), a corrected sentence and a short explanation in English.

- **Ground truth ("gold"):** the corpus's human correction of each sentence (one annotator's minimal correction). Case-only and punctuation-only edits are ignored.
- **Correct verdict:** the model says `incorrect` if and only if the gold has a real edit. A check that fails (no valid answer after retries) counts as wrong.
- **Perfekt error found and fixed:** verdict `incorrect` **and** the model's correction contains the gold auxiliary and participle.
- **False alarms**, counted separately from misses: an error-free sentence called incorrect (sentence false alarm), and a correct Perfekt form changed into a wrong or needless one (Perfekt false alarm).
- **Hand check:** every automatic Perfekt miss, Perfekt change and false alarm was judged by hand against the gold (`hand-check.json` in each results folder). These judgments were made by the AI coding assistant (Claude Code), not by a human German expert.
- **Fully correct explanation:** everything the explanation and correction claim about German grammar is true, the main mistake is named, and the learner's meaning is kept. Rated *correct / partly / wrong* on 30 checks from run 1 of `gemma4:12b`, by an AI assistant (Claude), with a short note per item: [`results/explanation-ratings.md`](results/explanation-ratings.md). The planned learner-clarity rating was not done.
- **Runs:** 3 per model (Opus: 1, for cost). Runs repeat the same sentences, so they measure consistency, not independent replications.

## Results

Pooled over all runs. Full table, including per-level results, consistency and cost: [`results/summary.csv`](results/summary.csv) and [`results/v3-cloud/openrouter-comparison.md`](results/v3-cloud/openrouter-comparison.md).

| | gemma4:12b (local) | Claude Opus 5.5 | DeepSeek V4 Pro | Nemotron 3.5 Super (free) |
|---|---|---|---|---|
| Where it runs | Laptop GPU, €0 | Cloud, paid | Cloud, paid | Cloud, free tier |
| Runs (checks) | 3 (246) | 1 (82) | 3 (246) | 3 (246) |
| Verdict accuracy | 93% (229/246) | 95% (78/82) | 94% (232/246) | 94% (232/246) |
| Perfekt errors found and fixed | 90% (89/99) | 94% (31/33) | 93% (92/99) | 87% (86/99) |
| Error-free sentences called wrong | 7% (3/42) | 7% (1/14) | 7% (3/42) | 19% (8/42) |
| Correct Perfekt forms changed | 0% (0/144) | 0% (0/48) | 1% (1/144) | 1% (1/146) |
| Same verdict in every run | 79/82 | – | 74/82 | 79/82 |
| Mean time per check | 41.6 s | 6.9 s | 12.1 s | 17.5 s |
| Cost per check | €0 (electricity not counted) | $0.014 | $0.0011 | $0 |

**How to read this:**

- **There is no clear winner.** One sentence is 1.2 points of accuracy, and with 82 sentences the 95% confidence interval for 76/82 (93%) is roughly 85–97%. All four models fall inside it.
- **Compare with a trivial baseline:** 68 of the 82 sentences contain an error, so a checker that always answers "incorrect" would already reach 83% verdict accuracy (but find and fix nothing, and fail every error-free sentence). The useful numbers are the Perfekt fix rate and the false-alarm rates.
- **The practical trade-off** is speed, cost and privacy, not accuracy: the local model is free and keeps learner answers on the machine, but is roughly 2–6× slower.

## Limits

- **Small sample.** 82 sentences (20 at A2); one sentence moves an A2 score by 5–10 points. Treat all numbers as rough estimates.
- **One grammar topic.** Only sentences with a Perfekt construction, levels A2–B1.
- **Free sentences are harder than app exercises.** Learners' own long sentences with several mistakes; the app's exercises are short and constrained, so its real accuracy may differ.
- **Explanation quality is the weak spot,** and its evidence is thin: 29 rated explanations from one model and one run, rated by an AI assistant, not by a German teacher.
- **No human expert adjudication.** The gold is human; the hand checks and filtering decisions were made by an AI assistant.
- **Possible training-data contamination.** The corpus has been public since 2018; any model may have seen it.
- **Informal earlier model tests.** Before this benchmark, models were compared informally (logged by the author as tests #1–#21: hand-written sentences, mostly one run, no fixed scoring). They guided the choice of `gemma4:12b` for the app but are **not** reported as results here. The more systematic screening (two hand-written tests with 12 mistakes, 3 runs each, same setup for all 8 local models: `gemma4:12b`, `gemma4:12b-it-qat`, `qwen3:30b-a3b`, `qwen3:8b`, `qwen2.5:14b`, `qwen2.5:7b`, `mistral-nemo`, `mistral-small3.2`) is in [`results/screening/`](results/screening/correction-benchmarks.md). `gemma4:12b` found 36/36 mistakes with 30/36 fully correct explanations; the closest, `qwen3:30b-a3b`, found 35/36 but explained 15/36 fully correctly. Graded by an AI assistant.

  ![8 local models screened](results/screening/screening-8-models.png)

- **Settings differ slightly for Opus** (no temperature control on OpenRouter), and cloud timings include network and provider load.
- **Development process.** The study was designed and directed by the author; most code and the method write-up were produced with an AI coding assistant (Claude Code).

## Engineering note: 226 s → 59 s

During app development, one batch check (5 answers) ran for 226 s and then failed: the model's thinking looped until it filled the 4,096-token context. After adding a token cap, a thinking-off retry and later removing an ambiguous prompt rule, the same case completed with thinking in 59 s (single run). This is a fix for one failure case, not a general speed-up. Write-up: [`docs/thinking-loop-fix.md`](docs/thinking-loop-fix.md).

## Reproduce

### 1. Re-score the saved outputs (no GPU or API key needed)

```bash
git clone https://github.com/MoizFaroq/llm-german-tutor-benchmark.git
cd llm-german-tutor-benchmark
npm install

# gemma4:12b: recompute the scores from the raw outputs and the hand checks
mkdir -p /tmp/score && cp results/v3-gemma/hand-check.json /tmp/score/
npm run score -- results/v3-gemma/runs /tmp/score --no-sample
diff <(jq -S .metrics results/v3-gemma/scores.json) <(jq -S .metrics /tmp/score/scores.json) && echo "scores match"   # needs jq
```

The same works for each cloud model with `results/v3-cloud/<model>/runs` and its `hand-check.json`. All four reproduce the published scores exactly.

### 2. Run the local model yourself

```bash
ollama pull gemma4:12b          # ~8 GB; needs a GPU with ~8 GB VRAM for full speed
cp .env.example .env            # defaults point at Ollama on localhost
npm run run:local               # 82 sentences x 3 runs -> results/my-run (about 3 h on an RTX 4070 Laptop)
mkdir -p results/my-run/scored
npm run score -- results/my-run results/my-run/scored
```

New outputs produce new automatic misses and false alarms; they are listed in `to-hand-check.md` and need a hand judgment in `hand-check.json` before the final scores are complete.

### 3. Cloud models (optional, costs money)

Put `OPENROUTER_API_KEY=...` in `.env.local` (git-ignored) or the environment, then:

```bash
npm run run:openrouter -- deepseek/deepseek-v4-pro-0813 data/selection.json results/my-deepseek 3 0.0015 1.00
```

Arguments: model, selection, output folder, runs, expected cost per check (USD), budget (USD). The script stops when the budget would be exceeded and caps the price per token.

### 4. Rebuild the selection (optional)

Download the corpora into `.data/datasets/` as described in [`data/README.md`](data/README.md), then `npm run select`. It applies the frozen rule and `data/hand-labels.json`, and writes `data/selection.json`.

## Repository layout

```
src/lib/          check prompt, JSON schemas and model client (shared with the original app)
src/benchmark/    select.ts, run.ts, openrouter.ts, score.ts, compare.ts, lib.ts
data/             the 82 selected sentences, hand labels, data licence
results/          raw outputs, hand checks and scores per model; summary.csv;
                  explanation ratings; screening summary
docs/             method plan; thinking-loop fix
```

## Licence and citation

- **Code** (`src/`): MIT, see [`LICENSE`](LICENSE).
- **Data and model outputs** (`data/`, `results/`): CC BY-SA 4.0, because they contain corpus sentences.

Please cite the corpora if you use the data:

- Boyd, A. (2018). Using Wikipedia Edits in Low Resource Grammatical Error Correction. *Proceedings of the 4th Workshop on Noisy User-generated Text (W-NUT)*. https://aclanthology.org/W18-6111
- Boyd, A., Hana, J., Nicolas, L., Meurers, D., Wisniewski, K., Abel, A., Schöne, K., Štindlová, B., & Vettori, C. (2014). The MERLIN corpus: Learner language and the CEFR. *Proceedings of LREC 2014*, 1281–1288.

Author: Moiz Farooq, MSc Artificial Intelligence student, BTU Cottbus-Senftenberg.
