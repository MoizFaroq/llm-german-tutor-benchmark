Notes on the wrong verdicts (read by hand, 14 Dec 2026):

- **One run only** (budget). Temperature was left out: no OpenRouter endpoint of this model accepts it, so the model's default applies; the other settings match gemma's run.
- Lines 1687 (A2) and 2328 (B1): no check, as with gemma. Both are over 40 words; the correction exceeded the app's 300-character limit and validation rejected it twice.
- Line 2048 (no-error): adds the reflexive "uns" (sich etwas ansehen). Judged a real error the gold missed (the same annotator writes "haben uns ... angesehen" in lines 1439 and 2212), so it is not counted as a false alarm, but verdict accuracy still follows the gold and counts it wrong.
- Line 2210 (no-error): calls the informal ellipsis "dann nach Hause zurück" a missing participle; the same false alarm as gemma.
