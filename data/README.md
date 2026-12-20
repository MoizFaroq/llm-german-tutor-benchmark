# Data

## What is here

| File | Content |
|---|---|
| `selection.json` | The 82 benchmark items: test-split line number, MERLIN text ID, CEFR level (A2/B1), class (`perfekt-error`, `other-errors`, `no-error`), the learner's sentence, the gold correction and its ERRANT-style edits. |
| `hand-labels.json` | Manual decisions made while building the selection, before any model was run: 12 sentences excluded (not Perfekt sentences), 8 reclassified, 1 gold form completed. |
| `LICENSE-CC-BY-SA-4.0.txt` | Full text of the licence that covers this folder and the model outputs in `results/`. |

The full corpora are **not** included. Only the 82 selected sentence pairs are redistributed, with attribution, under the same licence.

## Sources and licence

All 82 sentences come from the MERLIN part of the **Falko-MERLIN GEC corpus**, test split.

- **Falko-MERLIN GEC corpus:** Adriane Boyd (2018). *Using Wikipedia Edits in Low Resource Grammatical Error Correction.* Proceedings of the 4th Workshop on Noisy User-generated Text (W-NUT). https://aclanthology.org/W18-6111 . Data: `data.tar.gz` linked from https://github.com/adrianeboyd/boyd-wnut2018 . Licence: CC BY-SA 4.0 (the `LICENSE` file shipped with the data).
- **MERLIN corpus** (source of the learner texts and CEFR levels): Boyd, Hana, Nicolas, Meurers, Wisniewski, Abel, Schöne, Štindlová & Vettori (2014). *The MERLIN corpus: Learner language and the CEFR.* LREC 2014, pp. 1281–1288. https://www.merlin-platform.eu/ . Licence: CC BY-SA 4.0.
- **CEFR levels** were taken from the UniversalCEFR release of MERLIN German, `merlin-de.json`: https://huggingface.co/datasets/UniversalCEFR/merlin_de (CC BY-SA 4.0).

**Licence of this folder and of `results/`:** CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Changes made: sentence pairs selected and filtered for Perfekt constructions, labelled with a class, and in one case the gold Perfekt form completed (see `hand-labels.json`). The learner texts are the anonymised MERLIN texts (names and places were replaced in the original corpus, e.g. "Stadt X").

## Getting the full data to re-run the selection

Download into `.data/datasets/` (git-ignored):

1. `.data/datasets/falko-merlin/data/` from `data.tar.gz` (link above).
2. `.data/datasets/merlin/merlin-de.json` from the UniversalCEFR dataset (plain JSON; no loading script needed).
