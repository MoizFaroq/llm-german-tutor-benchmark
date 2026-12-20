Notes on the wrong verdicts (read by hand, 14 Dec 2026):

- Every call went to the provider Baidu (fp8 weights, the cheapest endpoint that supports structured output). Same settings as gemma's run: temperature 0, reasoning effort medium.
- Lines 1687 (A2) and 2328 (B1), every run: no check, as with gemma and Opus (correction over the app's 300-character limit).
- Less stable than gemma at temperature 0: 8 sentences got different verdicts in different runs (1322, 1330, 1516, 2048, 2209, 2210 among them), and only 32/82 corrections were word-for-word the same in all runs.
- Line 2209 (run 3): called "habe ich gekocht für meine Familie" correct; its own correction moves the participle to the end.
- Line 2107 (run 1): judged strictly as missed. A Präteritum correction ("brachte mit") is correct German, but does not teach the Perfekt.
- Line 2149 (run 3): the capital guard changed a capitals-only "incorrect" to "correct", which is right for this error-free sentence.
