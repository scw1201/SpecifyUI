"""Score every rendered page and calculate paired differences on the fixed sample."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
import json
import os
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image
from skimage.metrics import structural_similarity


ROOT = Path(__file__).resolve().parent
CLIP_PYTHON = sys.executable
ARMS = ("text", "spec")
METRICS = ("mse", "ssim", "clip")
RESAMPLE_SEED = 20261120
BOOTSTRAPS = 10000
PERMUTATIONS = 50000


def read(path):
    return json.loads(path.read_text())


def write(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n")


def rgb(path):
    with Image.open(path) as image:
        output = Image.new("RGBA", image.size, "white")
        output.alpha_composite(image.convert("RGBA"))
        return output.convert("RGB")


def pad(image, size):
    output = Image.new("RGB", size, "white")
    output.paste(image, (0, 0))
    return output


def array01(image):
    return np.asarray(image, dtype=np.float32) / np.float32(255)


def clip_input(crops, directory, case_id, arm, image):
    path = directory / f"{arm}.png"
    image.resize((224, 224), Image.Resampling.BICUBIC).save(path)
    crops.append({"key": f"{case_id}/{arm}", "path": str(path)})


def score_case(batch, case, states, crops, arms=ARMS):
    case_id = case["case_id"]
    directory = batch / case_id
    reference = rgb(ROOT / case["reference"])
    if reference.size != (case["width"], case["height"]):
        raise ValueError(f"Reference dimensions changed for {case_id}")
    row = {"case_id": case_id, "draw_rank": case["draw_rank"],
           "prompt_development": case["prompt_development"],
           "shared_extraction": (directory / "shared.spec.json").is_file(),
           "reference_width": reference.width, "reference_height": reference.height}
    images = {}
    for arm in arms:
        state = states[case_id, arm]
        arm_dir = directory / arm
        row[f"{arm}_compiled"] = state["compiled"]
        row[f"{arm}_rendered"] = state["rendered"]
        if not state["rendered"]:
            if (directory / "extraction.failure.json").is_file():
                row[f"{arm}_issue"] = "Shared extraction failed"
            elif (arm_dir / "generation.json").is_file():
                generation = read(arm_dir / "generation.json")
                row[f"{arm}_issue"] = generation.get("issue", state.get("issue"))
            else:
                row[f"{arm}_issue"] = state.get("issue")
            continue
        image = rgb(arm_dir / "render.png")
        row[f"{arm}_width"], row[f"{arm}_height"] = image.size
        images[arm] = image
    if not images:
        return row

    all_images = [reference, *images.values()]
    size = (max(img.width for img in all_images), max(img.height for img in all_images))
    row["canvas_width"], row["canvas_height"] = size
    aligned_reference = pad(reference, size)
    reference_array = array01(aligned_reference)
    clip_dir = directory / "metric-inputs"
    clip_dir.mkdir(exist_ok=True)
    clip_input(crops, clip_dir, case_id, "reference", aligned_reference)
    for arm, image in images.items():
        aligned = pad(image, size)
        pixels = array01(aligned)
        row[f"{arm}_mse"] = float(np.mean(np.square(reference_array - pixels), dtype=np.float64))
        row[f"{arm}_ssim"] = float(structural_similarity(reference_array, pixels, data_range=1, channel_axis=2))
        clip_input(crops, clip_dir, case_id, arm, aligned)
    return row


def paired_metrics(rows, text_arm="text", spec_arm="spec"):
    paired = [row for row in rows if row[f"{text_arm}_rendered"] and row[f"{spec_arm}_rendered"]]
    if not paired:
        return {}
    rng = np.random.default_rng(RESAMPLE_SEED)
    resamples = rng.integers(0, len(paired), size=(BOOTSTRAPS, len(paired)))
    signs = rng.choice((-1.0, 1.0), size=(PERMUTATIONS, len(paired)))
    results = {}
    for metric in METRICS:
        text = np.array([row[f"{text_arm}_{metric}"] for row in paired])
        spec = np.array([row[f"{spec_arm}_{metric}"] for row in paired])
        delta = spec - text
        direction = -delta if metric == "mse" else delta
        ties = np.isclose(delta, 0, rtol=0, atol=1e-10)
        ci = np.quantile(delta[resamples].mean(axis=1), (0.025, 0.975))
        permuted = np.abs((signs * delta).mean(axis=1))
        p_value = (np.sum(permuted >= abs(delta.mean()) - 1e-12) + 1) / (PERMUTATIONS + 1)
        results[metric] = {
            "n": len(paired),
            "text_mean": float(text.mean()),
            "spec_mean": float(spec.mean()),
            "text_sd": float(text.std(ddof=1)) if len(paired) > 1 else None,
            "spec_sd": float(spec.std(ddof=1)) if len(paired) > 1 else None,
            "spec_minus_text": float(delta.mean()),
            "ci95": ci.tolist(),
            "permutation_p": float(p_value),
            "spec_wins": int(np.sum((direction > 0) & ~ties)),
            "ties": int(ties.sum()),
            "text_wins": int(np.sum((direction < 0) & ~ties)),
        }
    adjusted = 0.0
    order = sorted(results, key=lambda metric: results[metric]["permutation_p"])
    for index, metric in enumerate(order):
        item = results[metric]
        adjusted = min(1.0, max(adjusted, item["permutation_p"] * (len(order) - index)))
        item["holm_p"] = adjusted
    return results


def score(run_name):
    batch = ROOT / "runs" / run_name
    plan = read(batch / "plan.json")
    manifest = read(ROOT / plan["manifest"])
    arms = plan["arms"]
    render = read(batch / "render-results.json")
    selected = set(plan["case_ids"])
    cases = [case for case in manifest["cases"] if case["case_id"] in selected]
    if len(cases) != len(selected):
        raise ValueError("Run plan contains unknown case IDs")
    states = {(row["case_id"], row["arm"]): row for row in render["results"]}
    expected = {(case["case_id"], arm) for case in cases for arm in arms}
    if len(render["results"]) != len(expected) or set(states) != expected:
        raise ValueError("Renderer results do not cover the frozen sample and both arms")
    crops = []
    rows = []

    def measure(case):
        inputs = []
        return score_case(batch, case, states, inputs, arms), inputs

    with ThreadPoolExecutor(max_workers=4) as pool:
        for index, (row, inputs) in enumerate(pool.map(measure, cases), 1):
            rows.append(row)
            crops.extend(inputs)
            if index % 50 == 0 or index == len(cases):
                print(f"Pixel metrics {index}/{len(cases)} cases", flush=True)

    clip_meta = None
    if crops:
        inputs, output = batch / "clip-inputs.json", batch / "clip-features.json"
        write(inputs, crops)
        subprocess.run([os.environ.get("DESIGN2CODE_CLIP_PYTHON", str(CLIP_PYTHON)),
                        str(ROOT / "clip_features.py"), str(inputs), str(output)], check=True)
        clip_meta = read(output)
        vectors = clip_meta.pop("vectors")
        for row in rows:
            case_id = row["case_id"]
            for arm in arms:
                if row[f"{arm}_rendered"]:
                    similarity = np.dot(vectors[f"{case_id}/reference"], vectors[f"{case_id}/{arm}"])
                    row[f"{arm}_clip"] = float(np.clip(similarity, -1, 1))
            if all(row.get(f"{arm}_rendered", False) for arm in ARMS):
                for metric in METRICS:
                    row[f"spec_minus_text_{metric}"] = row[f"spec_{metric}"] - row[f"text_{metric}"]

    columns = ["case_id", "draw_rank", "prompt_development", "shared_extraction",
               "reference_width", "reference_height", "canvas_width", "canvas_height"]
    for arm in arms:
        columns.extend(f"{arm}_{field}" for field in ("compiled", "rendered", "width", "height", *METRICS, "issue"))
    if all(arm in arms for arm in ARMS):
        columns.extend(f"spec_minus_text_{metric}" for metric in METRICS)
    with (batch / "scores.csv").open("w", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)
    matched = [row for row in rows if all(row[f"{arm}_rendered"] for arm in arms)]
    summary = {
        "run": run_name,
        "selected": len(cases),
        "compiled": {arm: sum(row[f"{arm}_compiled"] for row in rows) for arm in arms},
        "rendered": {arm: sum(row[f"{arm}_rendered"] for row in rows) for arm in arms},
        "complete_pairs": len(matched),
        "excluded_from_paired_scores": [row["case_id"] for row in rows if not all(row[f"{arm}_rendered"] for arm in arms)],
        "statistical_settings": {"seed": RESAMPLE_SEED, "bootstrap_resamples": BOOTSTRAPS,
                                 "sign_flip_resamples": PERMUTATIONS},
        "renderer": {key: value for key, value in render.items() if key != "results"},
        "clip": clip_meta,
    }
    summary["paired_scores"] = paired_metrics(matched)
    outside = [row for row in rows if not row["prompt_development"]]
    summary["shared_extraction"] = sum(row["shared_extraction"] for row in rows)
    summary["outside_prompt_development"] = {
        "selected": len(outside),
        "shared_extraction": sum(row["shared_extraction"] for row in outside),
        "compiled": {arm: sum(row[f"{arm}_compiled"] for row in outside) for arm in arms},
        "rendered": {arm: sum(row[f"{arm}_rendered"] for row in outside) for arm in arms},
        "complete_pairs": sum(all(row[f"{arm}_rendered"] for arm in arms) for row in outside),
        "paired_scores": paired_metrics(outside),
    }
    write(batch / "summary.json", summary)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run", nargs="?", default="release")
    args = parser.parse_args()
    if not args.run.replace("-", "").replace("_", "").isalnum():
        parser.error("Use a simple run name.")
    score(args.run)
