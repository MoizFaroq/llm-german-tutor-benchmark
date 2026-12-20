Notes on the wrong verdicts (read by hand, 14 Dec 2026):

- Free endpoint, every call served by Nvidia. Same settings as gemma's run: temperature 0, reasoning effort medium.
- It thinks long: 48/246 checks hit the app's 2,500-token cap and were retried with thinking off ("quick checks"); the cap was set for gemma. Its numbers therefore partly measure answers without thinking.
- Lines 1687 (every run) and 2328 (run 1): no check (correction over the app's 300-character limit).
- Error-free sentences called wrong in every run: 1322 (claims "dass" is needed between two main clauses; run 1 only flagged commas), 2048 (comma between main clauses) and 2210 (the informal ellipsis, as with every model).
- Line 1730 (run 1): kept "habe ... nach Mexiko geflogen"; fliegen to a place takes sein. The other models fixed it.
- Lines 1507 and 2149: the capital guard turned capitals-only "incorrect" verdicts into "correct" in every run, which is right for these error-free sentences.
