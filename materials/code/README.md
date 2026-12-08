# SpecifyUI experiment code

This directory accompanies the released questionnaire, Design2Code, and scoped-editing tables. The published-input workflow uses the same frozen prompts, page fixtures, and scoring criteria as the experiments. Model and browser configuration use environment variables.

## Reproduce results from the released tables

From the archive root, with Python 3.10–3.12:

```sh
python -m pip install -r code/requirements.txt
python code/reproduce_results.py
```

The command prints the questionnaire tests, both Design2Code cohorts, the three editing cohorts, and the participant-linked timing statistics as JSON. It checks the results against the included tables and summaries. It works offline with the dependencies installed.

## Generate and score new runs

In `code/`, install the pinned browser runtime dependencies with `npm ci`. If you are using Playwright's bundled browser, install it with `npx playwright install chromium`. For closest correspondence with the recorded renders, set `SPECIFYUI_CHROME` to a Chromium 158.0.8127.37 executable. Use Python dependencies from `requirements.txt` in the shell that launches the experiments.

Supply `SPECIFYUI_MODEL_URL` for a chat-completions endpoint and `SPECIFYUI_MODEL_API_KEY` if it authenticates requests. The default requested model identifier is `qwen3.8-flash`. `SPECIFYUI_MODEL_NAME` overrides it when a provider uses a different deployment identifier. The adapter sends `enable_thinking: true` and `reasoning_effort: low`, and reads the response completion-token count. Use an endpoint that supports those fields and image inputs. A new model run produces a new sample of completions.

### Design2Code

Run these commands from `code/design2code/`:

```sh
python prepare_references.py
python generate.py --run release
node render.mjs release
python score.py release
```

`prepare_references.py` downloads the pinned 484-case manifest's reference PNGs and verifies their digests. Use `--source-dir` to read them from a local mirror. The registry case uses a checksum-verified redacted model input. The preparation script can use the original Arial font with `--redaction-font` or read an archived redacted PNG with `--model-input`. For that input, verification also accepts an exact match of the decoded RGB pixels, independent of PNG compression. Use a matching `--case ID` on the first two commands for a single-case run. The generator saves its frozen plan and responses under `runs/<name>/`. The renderer and scorer use the cases in that plan.

MSE and SSIM are computed from the aligned pixels. Before running `score.py`, install the packages in `code/requirements-clip.txt` in the embedding environment and cache the model revision shown below. Use `DESIGN2CODE_CLIP_PYTHON` to select that environment's Python interpreter.

```sh
python -c 'from huggingface_hub import snapshot_download; snapshot_download("openai/clip-vit-base-patch32", revision="3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268")'
```

### Scoped editing

For the 24 React layout tasks, use `code/scoped-editing/external_edit/`:

```sh
node evaluate.mjs --validate
python run.py
node evaluate.mjs
python summarize.py
```

For the 12 local-style tasks, use `code/scoped-editing/scoped_style/`:

```sh
python prepare_assets.py
node bench.mjs --validate
python run_study.py
node bench.mjs --score
python summarize.py
```

For the 12 Redux and Material UI layout tasks, use `code/scoped-editing/replication_inputs/`:

```sh
python prepare_inputs.py
node evaluate.mjs --validate
python run.py
node evaluate.mjs
python summarize.py
```

The Redux/Material UI runner uses the frozen source fixtures also used by the local-style experiment, with its own layout requests and scoring rules. `prepare_inputs.py` accepts `--avatar` to use a local copy of the pinned upstream avatar.

Both workflows check the fixture before scoring. The local-style setup fetches the pinned upstream avatar used by the dashboard. The compiler checks an executable candidate against the generated plan before fallback. The final scorer applies the published task rules. To run a single task, append its ID to generation and scoring. The local-style validator also accepts a single task ID. The summarizers expect a complete cohort run. Fresh pixel-level measurements can vary with browser rendering. The offline command reproduces the results from the archived scores.

## Fixture credits

The page fixtures adapt examples from the React documentation, Redux, and Material UI. React pages are identified by Sandpack index. [Source pages and commits](../scoped-editing/cases.csv) · [React documentation license](scoped-editing/licenses/react-docs.txt) · [Redux license](scoped-editing/licenses/redux.txt) · [Material UI license](scoped-editing/licenses/material-ui.txt)
