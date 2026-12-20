# Engineering note: the 226 s -> 59 s thinking-loop fix

Extract from the development log of the original app (December 2026). It documents **one bug case**: a batch check of 5 answers (3 translations, 1 wrong fill answer) that ran for 226 s and then failed. It is **not** a general speed-up: on the 82-sentence benchmark a single check takes 41.6 s on average. All runs below are single runs through the app on an RTX 4070 Laptop GPU (8 GB), gemma4:12b via Ollama.

### Bug: check fails after ~4 minutes (3 translations + 1 wrong fill)

Reported from a real browser test. The check failed with "The AI returned an unusable response" after two attempts of about 1.9 minutes each.

Test input:

| # | Type | Exercise | Answer |
|---|---|---|---|
| 1 | fill | Max ___ heute sehr früh ___. (aufstehen) | hat aufgestanden (wrong, key: ist aufgestanden) |
| 2 | translate | Lena came along to the cinema. | Lena ist mit ins Kino gekommen. |
| 3 | fill | Er ___ gestern Abend lange ___. (fernsehen) | hat ferngesehen |
| 4 | translate | You spoke with the teacher. | Du Hast mit dem Lehrer gesprochen. |
| 5 | translate | Max saw his friend in the park. | Max hat seinen Freund im Park gesehen. |

### Reproduction

Reproduced through the app on the first try: **226 s, then an error**. The new rejection log shows for both attempts:

| Attempt | Time | finish_reason | Prompt tokens | Completion tokens | Thinking (chars) | Answer (chars) |
|---|---|---|---|---|---|---|
| 1 | 109.9 s | length | 875 | 3220 | 12238 | 0 |
| 2 | 116.0 s | length | 875 | 3220 | 12238 | 0 |

- 875 + 3220 = 4095 tokens: the context was full. The model never started its answer, so there was no JSON to parse.
- Both attempts were identical down to the token. At temperature 0 the output is deterministic, so retrying the same request can never succeed.
- The raw outputs (thinking included) are saved in `.debug/ai-failures.jsonl` (git-ignored).

### Cause

1. **Context length.** Ollama runs `gemma4:12b` with a **4096-token context**: `ollama ps` shows CONTEXT 4096 and `/api/ps` reports `context_length: 4096`. No `OLLAMA_CONTEXT_LENGTH` is set.
2. **The model gets stuck re-checking itself.** The saved thinking has 166 lines. "*Wait, let's check the "explanation" for ID 1 again:*" appears 7 times, each time re-checking an explanation it had already got right ("aufstehen requires sein"). 13 lines deliberate about "Du **Hast**". The prompt only says a capital at the *start* of a sentence is not an error, so a capital in the middle is ambiguous. That ambiguity probably fed the loop (not tested).
3. **The context can't be raised per request through the OpenAI-compatible endpoint.** `/v1/chat/completions` ignores `num_ctx`, both as a top-level field and inside `options` (still 4096 afterwards). Only the native `/api/chat` honours `options.num_ctx`. Server-side options: a Modelfile variant (`PARAMETER num_ctx 8192`) or the server-wide `OLLAMA_CONTEXT_LENGTH` environment variable.

### Experiments (same system prompt, schema and input as the app, direct to Ollama)

| Setting | Time | finish_reason | Completion tokens | Thinking (chars) | Valid JSON |
|---|---|---|---|---|---|
| native API, num_ctx 4096 | 124.5 s | length | 3221 | 12211 | no (same failure) |
| native API, num_ctx 8192 | 76.9 s | stop | 1775 | 5832 | **yes**, all verdicts right |

At 8192 it succeeded with **fewer** tokens (1775 against 3221). A different context size changes the arithmetic slightly, and at temperature 0 that sent the thinking down a different, shorter path. So 8192 avoided this loop by luck, not because the loop needed more room. **A bigger context alone is not a guaranteed fix**: a loop at 8192 would run about twice as long before failing.

GPU memory (RTX 4070 Laptop, 8188 MiB total, measured with `nvidia-smi`, total for the whole GPU):

| State | GPU memory used | Ollama placement |
|---|---|---|
| model unloaded | 862 MiB | – |
| loaded, num_ctx 4096 | 7679 MiB | 100% GPU |
| loaded, num_ctx 8192 | 7561 MiB | 100% GPU |
| loaded, num_ctx 16384 | 7594 MiB | 100% GPU |

Memory does not grow with context size here, and the model stays fully on the GPU even at 16384. (This fits gemma's sliding-window attention, where most layers keep a fixed-size cache. `ollama ps` reports SIZE ≈ 1 GB, which is clearly not the real footprint.)

Speed of a normal request (case b) at both sizes: 53.1 s at 4096 and 56.1 s at 8192, with about the same tokens (1291 and 1273). Both runs include a model reload, so throughput (~24 tok/s) is the fair comparison, and it is the same.

### Fix implemented (not committed)

1. **Token cap on the check call:** `max_tokens` 2500 (env `AI_CHECK_MAX_TOKENS`). The longest successful check seen used ~1,860 tokens. Prompt + cap stays inside 4096, so a runaway stops by itself.
2. **Smarter retry:** when an attempt is cut off by the token limit, the retry runs **with thinking off** instead of repeating the identical request.
3. **Diagnostics:** every rejected attempt logs finish_reason, prompt and completion tokens, thinking length, time, thinking setting and the last 300 characters of output. The full raw output goes to `.debug/ai-failures.jsonl`.
4. **Page:** items the AI did not finish show "Not checked, please try again." Wrong fill answers whose explanation is missing show "Explanation not available, please try again." Not verified in a browser (browser tools were off in this session).

Results through the app (default 4096 context):

| Request | Before fix | With fix |
|---|---|---|
| Bug case | 226 s, error, no translation results | **106 s, all 5 results** (94 s capped thinking + ~12 s retry with thinking off) |
| Case (a) | 30.6 s (avg of 3) | 34.6 s (1 run) |
| Case (b) | 42.6 s (avg of 3) | 46.3 s (1 run) |
| GPU memory during bug case | – | 7575–7808 MiB (unchanged) |

The ~4 s difference in (a) and (b) is noise, not the cap. The same case (a) request straight to Ollama, with and without `max_tokens: 2500`, two runs each: identical completion tokens (921), identical thinking (2836 chars), 30.8–31.2 s every time. The cap only matters when a response would run past it.

Bug case results with the fix:

| # | Verdict | Explanation |
|---|---|---|
| 1 | ✗ (key) | The verb 'aufstehen' indicates a change of state/movement, so it requires the auxiliary 'sein' instead of 'haben'. The correct form for Max is 'ist aufgestanden'. |
| 2 | ✓ | Perfect! You correctly used the auxiliary 'sein' for movement and the correct participle 'gekommen'. |
| 3 | ✓ (key) | Correct! fernsehen takes haben, and its participle is ferngesehen. |
| 4 | ✓ | The sentence is correct, but remember that 'hast' should not be capitalized in the middle of a sentence. |
| 5 | ✓ | Great job! You used the correct auxiliary 'hat' and the correct accusative form 'seinen Freund'. |

### Trade-offs and open points

- **The fallback answer is written with thinking off.** Earlier tests showed thinking off can invent grammar rules in explanations. Here that only happens when thinking has already failed, and the alternative is no answer at all. Explanations of wrong fill answers are less at risk because the AI is given the verb facts.
- **Worst case is still ~1 m 45 s** (cap ~94 s + fallback). A lower cap would fail faster but risks cutting off legitimate long thinking (seen up to ~1,860 tokens).
- **Raising the context to 8192 (optional, recommended as headroom):** no measured cost in GPU memory or speed. It needs a server-side change, e.g. `ollama create gemma4-12b-8k` from a Modelfile with `FROM gemma4:12b` and `PARAMETER num_ctx 8192`, then `AI_MODEL=gemma4-12b-8k`. Not done, because it changes the Ollama setup. With a bigger context the cap could be raised a little too.
- **#4 "Du Hast":** marked correct with a note. The prompt doesn't say whether a wrong capital in the middle of a sentence is an error, and the thinking spent 13 lines on it. Stating the rule explicitly would make grading consistent and might also reduce this kind of loop (untested).
- A request timeout is not needed with the cap: the OpenAI client's default timeout is 10 minutes, and the cap ends runaways long before that.


### Final runs after the later prompt change (one run each)


| Request | Fill results after | All results after | AI | Verdicts |
|---|---|---|---|---|
| Bug case | 0.05 s | **59.2 s** | thinking, **finished normally** (no cap, no quick check) | ✗ ✓ ✓ ✓ ✓ |
| Case (a) | 0.05 s | **25.9 s** | thinking | ✓ ✓ ✓ ✓ ✓ |
| Case (b) | 0.05 s | 46.4 s | thinking | ✗ ✓ ✓ ✓ ✗ |
| "Lena Hat die Musik gehört." test | 0.05 s | 26.7 s | thinking | ✓ ✓ ✓ **✓** ✓ |
| Fill word-count test (extra test) | 0.05 s | 34.3 s | thinking, explain only (2 items) | ✗ ✗ ✗ ✓ ✗ |

GPU memory during the runs: 7605–7838 MiB, model 100% on GPU.

- **The bug case now finishes with thinking in 59 s.** Before, it hit the cap and needed the quick check (102–104 s). Removing the capitalisation rule from the prompt apparently removed what the model kept going back to ("Du Hast"). This is one run, so the cap and fallback stay as a safety net.
- **Case (a) at 25.9 s is the fastest so far** (30.6 s at the last commit, 36.0 s with gemma4-8k and the long prompt). Case (b) at 46.4 s is in the usual 42–50 s range.
- **Capitals:** in both tests the AI judged the sentence correct by itself, now that it is told to ignore capitals. The code added the note. The guard did not have to flip a verdict in these runs; the flip logic is covered by the unit test above.
