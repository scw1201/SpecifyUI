# SpecifyUI experiment data

The release follows the 65-page SpecifyUI manuscript export saved on 30 November 2026. The data reproduce Tables C3, C4, C7, D1, D2, F1, and the reported scoped-editing counts in Appendix C.3.

## User-study questionnaires

`questionnaire/responses.csv` contains 320 scores from 16 participants. Each participant rated both workflows on five RQ2 items and five RQ3 items. Scores range from 1 (strongly disagree) to 7 (strongly agree). Join with `questionnaire/items.csv` on `questionnaire` and `item_id` for the manuscript labels. `questionnaire/rq2_counts.csv` gives the response distributions in Table F1.

The tables are adapted from Spec2UI User-Study Data v2.0.0 by the dataset authors. `source_item_id` and `source_wording_zh` preserve the labels in the archived CSV export. The manuscript uses its own RQ2 item wording and numbering. Manuscript Q1–Q5 correspond to export Q1, Q2, Q5, Q4, and Q3. The crosswalk was verified against both workflows’ full response distributions in Table F1 and the paired tests in Table C4. All scores and participant pairings retain their source values. [Dataset record](https://zenodo.org/records/21740984) · [Questionnaire license](questionnaire/LICENSE.txt)

## Design2Code reconstruction

`design2code/scores.csv` contains one row per page for all 484 benchmark cases. Both workflows rendered 454 pages in the full benchmark. The 454 pages outside the 30-page formal prompt-development set contain 426 paired renders. The flags `prompt_development` and `early_engineering_pilot` distinguish those case groups. The two flagged engineering pilot cases are in the evaluation outside formal prompt development, as in Tables D1 and D2.

`case_id` identifies the source screenshot and `reference_sha256` records its checksum. `shared_extraction`, `compiled`, and `rendered` record the outcomes of each stage. Empty score cells indicate an unavailable rendered output. One case used a redacted model input with its checksum recorded in the manifest. Scoring used the official reference PNG. The preparation script can regenerate the redaction or accept the exact archived redacted PNG.

The linear-text and SPEC JSON workflows use the same visual extraction. The SPEC JSON workflow also receives coordinate-aware generation instructions. MSE uses RGB values in [0, 1]. SSIM uses a 7 × 7 uniform window and CLIP uses ViT-B/32 cosine similarity. `design2code/summary.json` reports both paper cohorts. All metric differences use SPEC JSON minus linear text. [Pinned Design2Code source](https://huggingface.co/datasets/SALT-NLP/Design2Code/tree/e2f61f6e9d9b5ee201b81d8e0ae4d37aa13f8f25)

## Scoped editing

`scoped-editing/attempts.csv` contains 96 workflow records for 24 React layout tasks, 12 Redux/Material UI layout tasks, and 12 local-style tasks. `tasks.csv` gives the request and starting page ID. `cases.csv` gives the upstream source and pinned commit for each page. `summary.json` reports counts by cohort and workflow. The Redux/Material UI results use the original first-attempt outcomes in Appendix C.3.

`full_success` requires a rendered result that meets the edit target and preserves the protected properties. `target_attained` records whether the requested edit was achieved. `unintended_change` records the scorer's finding for rendered results. The field is empty when rendering failed. Counts use the task as the unit. The two workflow values are `executable_spec` and `natural_language_plan`.

## Timing

`timing/sessions.csv` contains the 32 participant-linked task sessions in Figure 10 and Tables C3 and C7. It gives initial, refinement, and total seconds. Total time equals initial plus refinement within each session. Timing participant IDs preserve the within-participant pairs for this analysis. `timing/summary.json` reports the task-level summaries and the task-adjusted tool contrasts.

`scoped-editing/request-timing.csv` gives recorded gateway elapsed seconds for planning, code generation, and repair requests. It has 183 elapsed values for 185 launched phases. `scoped-editing/attempt-timing.csv` sums the available request times for each engineering attempt. `total_gateway_seconds` is empty for the two attempts with unavailable timeout elapsed values. These intervals cover gateway requests and wrapper retries. They measure a different part of the workflow from user-study session time and exclude compilation and rendering time.

## File integrity

`SHA256SUMS.txt` lists the SHA-256 digest of each distributed file.

## Experiment code

[Reproduction instructions](code/README.md) cover offline statistical reproduction and the generation, rendering, and scoring workflows for the released reconstruction and editing cohorts.
