# SpecifyUI

**Bridging Structured Specifications and UI Generation to Support Controllable Design Refinement**

Yunnong Chen, Chengwei Shi, Xinyu Yu, Shixian Ding, Jingzhou Du, and Liuqing Chen

[Project Page](https://scw1201.github.io/SpecifyUI/) · [Paper](downloads/SpecifyUI-paper.pdf) · [Download Data & Code](downloads/SpecifyUI-open-data.zip)

![SpecifyUI extracts design choices from references, combines them in SPEC, and supports refinement of the generated interface.](assets/overview.png)

Designers often borrow a layout from one interface, a color palette from another, and individual components from a third. SpecifyUI lets them bring these choices together in **SPEC**, an editable representation of design decisions at the page, region, and component levels. Designers can inspect and change these attributes as they generate and refine a UI.

## How it works

SpecifyUI extracts design attributes from reference screenshots and combines selected attributes with the designer’s intent. The resulting SPEC guides the generation of an executable prototype. During refinement, designers can edit attributes directly or draw on another reference to revise part of the interface.

![SPEC represents page-, region-, and component-level design attributes.](assets/spec.png)

The paper examines reference reconstruction, controlled editing tasks, and a user study. It reports both the quality of the generated interfaces and whether edits achieve their targets while preserving properties that should stay unchanged.

## Data and code

This repository contains the paper, project website, and experiment materials. The materials can be browsed in [`materials/`](materials/) or downloaded as a [ZIP](downloads/SpecifyUI-open-data.zip).

| Material | Contents |
| --- | --- |
| [Questionnaires](materials/questionnaire/) | Participant responses, item labels, and response distributions |
| [Reference reconstruction](materials/design2code/) | Design2Code scores, case identifiers, and result summaries |
| [Scoped editing](materials/scoped-editing/) | Edit requests, source-page references, attempt outcomes, and timing records |
| [User-study timing](materials/timing/) | Session durations and summary statistics |
| [Experiment code](materials/code/) | Generation, rendering, scoring, and statistical analysis scripts, with experiment prompts and fixtures |
| [Paper and appendices](downloads/SpecifyUI-paper.pdf) | Method, evaluation, SPEC schema and example, and prompt templates |

The [data documentation](materials/README.md) explains the fields and measures. The [experiment guide](materials/code/README.md) gives the setup and commands for each experiment. The released code supports these experiments; the SpecifyUI prototype application is not included.

## Reproduce the reported statistics

With Python 3.10–3.12, run the following from the repository root:

```sh
cd materials
python -m pip install -r code/requirements.txt
python code/reproduce_results.py
```

This computes questionnaire tests, reconstruction and editing summaries, and timing statistics from the released tables. Once the dependencies are installed, it runs offline. To generate and score new model outputs, follow the [experiment guide](materials/code/README.md#generate-and-score-new-runs).

## Citation

```bibtex
@misc{chen_specifyui,
  title = {SpecifyUI: Bridging Structured Specifications and UI Generation to Support Controllable Design Refinement},
  author = {Chen, Yunnong and Shi, Chengwei and Yu, Xinyu and Ding, Shixian and Du, Jingzhou and Chen, Liuqing},
  howpublished = {Manuscript},
  url = {https://scw1201.github.io/SpecifyUI/}
}
```

## Credits and contact

The questionnaire data and experiment fixtures carry their own licenses. See the [questionnaire license](materials/questionnaire/LICENSE.txt) and [fixture credits](materials/code/README.md#fixture-credits).

For questions about the work, contact [Liuqing Chen](mailto:chenlq@zju.edu.cn).
