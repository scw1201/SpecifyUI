"""Run the frozen Design2Code comparison on the released cohort."""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import fcntl
import hashlib
import os
import json
import re
import subprocess

from jsonschema import ValidationError

from pixel_hints import measure
from prepare_references import verify_reference
from run import (CODE_TOKENS, ROOT, SCHEMA, VISION_TOKENS, dump, linearize,
                 read_instance, recover_format, response, validate_instance, visual_inputs)


PROMPTS = ROOT / "prompts"
MODEL_ERRORS = (ValueError, ValidationError, RuntimeError, OSError, subprocess.TimeoutExpired)


def read(path):
    return json.loads(path.read_text())


def identifier(content):
    return hashlib.sha256(content.encode()).hexdigest()


def plan_for(selected):
    manifest = ROOT / "manifest.json"
    prompts = {name: (PROMPTS / f"{name}.txt").read_text(encoding="utf-8")
               for name in ("extract", "text", "spec")}
    selected = sorted(selected, key=int)
    return {
        "requested_model": os.environ.get("SPECIFYUI_MODEL_NAME", "qwen3.8-flash"),
        "reasoning_effort": "low",
        "vision_max_tokens": VISION_TOKENS,
        "code_max_tokens": CODE_TOKENS,
        "schema_sha256": hashlib.sha256(SCHEMA.read_bytes()).hexdigest(),
        "pixel_hints_sha256": hashlib.sha256((ROOT / "pixel_hints.py").read_bytes()).hexdigest(),
        "manifest": manifest.name,
        "manifest_sha256": hashlib.sha256(manifest.read_bytes()).hexdigest(),
        "cohort": "cases", "arms": ["text", "spec"], "case_ids": selected,
        "prompts": prompts,
        "prompt_sha256": {name: identifier(source) for name, source in prompts.items()},
        "retrieval": False, "repair": False,
    }

def extract_case(case, directory, schema, policy):
    saved = directory / "shared.spec.json"
    if saved.is_file():
        return read(saved)
    if (directory / "extraction.failure.json").is_file():
        return None
    model_case = {**case, "reference": case.get("model_reference", case["reference"])}
    images, labels = visual_inputs(model_case, directory)
    hints = measure(ROOT / model_case["reference"])
    (directory / "pixel-hints.txt").write_text(hints + "\n")
    prompt = (
        policy["prompts"]["extract"] + f"\nOriginal canvas: {case['width']} px wide × {case['height']} px tall.\n"
        + "\n".join(labels) + "\n\nPixel measurements:\n" + hints
        + "\n\nSchema:\n" + json.dumps(schema, indent=2)
    )
    for attempt in (1, 2):
        name = directory / f"vision-{attempt}.raw"
        try:
            spec = read_instance(response(name, prompt, VISION_TOKENS, images), schema)
            sections = validate_instance(spec, schema)
        except MODEL_ERRORS as exc:
            dump(directory / f"vision-{attempt}.failure.json", {"error": str(exc)[:350]})
        else:
            (directory / "plain-description.txt").write_text(linearize(spec) + "\n")
            dump(saved, spec)
            print(f"{case['case_id']} extracted {len(sections)} sections", flush=True)
            return spec
    try:
        return recover_format(case, directory)
    except ValueError as exc:
        dump(directory / "extraction.failure.json", {"case_id": case["case_id"], "issue": str(exc)})
        print(f"{case['case_id']} extraction failed", flush=True)
        return None


def generate_arm(case, directory, arm, spec, policy):
    folder = directory / arm
    folder.mkdir(exist_ok=True)
    status = folder / "generation.json"
    if status.is_file():
        return
    design = linearize(spec) if arm == "text" else json.dumps(spec, ensure_ascii=False, indent=2)
    prompt = (policy["prompts"][arm] + f"\nReference dimensions: {case['width']} × {case['height']} CSS px."
              + "\n\nDesign description:\n" + design)
    result = {"generated": True, "case_id": case["case_id"], "arm": arm}
    try:
        code = response(folder / "model.raw", prompt, CODE_TOKENS)
        if not re.search(r"\bexport\s+default\b", code) or len(code) < 40:
            raise ValueError("Expected a JSX module with a default export")
        (folder / "Page.jsx").write_text(code + "\n")
    except MODEL_ERRORS as exc:
        result.update(generated=False, issue=str(exc)[:350])
    dump(status, result)
    action = "generated" if result["generated"] else "generation failed"
    print(f"{case['case_id']} {arm} {action}", flush=True)


def run_case(case, batch, schema, policy):
    directory = batch / case["case_id"]
    directory.mkdir(exist_ok=True)
    shared = extract_case(case, directory, schema, policy)
    if shared is None:
        return
    arms = policy["arms"]
    for arm in (arms if case["draw_rank"] % 2 else reversed(arms)):
        generate_arm(case, directory, arm, shared, policy)


def run_batch(batch, policy, workers):
    plan = batch / "plan.json"
    if plan.is_file():
        if read(plan)["policy_sha256"] != identifier(json.dumps(policy, sort_keys=True)):
            raise ValueError("Existing run was created with a different experiment plan")
    else:
        dump(plan, {**policy, "policy_sha256": identifier(json.dumps(policy, sort_keys=True)),
                    "started_at_utc": datetime.now(timezone.utc).isoformat()})
    schema = read(SCHEMA)
    selected = set(policy["case_ids"])
    cases = [case for case in read(ROOT / policy["manifest"])["cases"] if case["case_id"] in selected]
    with ThreadPoolExecutor(max_workers=workers) as pool:
        jobs = [pool.submit(run_case, case, batch, schema, policy) for case in cases]
        for completed, job in enumerate(as_completed(jobs), 1):
            job.result()
            if completed % 10 == 0 or completed == len(cases):
                print(f"{completed}/{len(cases)} cases finalized", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--case", action="append", default=[], help="Run only the selected release case IDs")
    parser.add_argument("--run", default="release", help="Name under runs/")
    args = parser.parse_args()
    if args.workers < 1 or not re.fullmatch(r"[A-Za-z0-9_-]+", args.run):
        parser.error("Use a positive worker count and a simple run name.")
    if not os.environ.get("SPECIFYUI_MODEL_URL"):
        parser.error("Set SPECIFYUI_MODEL_URL before starting generation.")
    manifest = read(ROOT / "manifest.json")["cases"]
    known = {case["case_id"] for case in manifest}
    if set(args.case) - known:
        parser.error("Case IDs must belong to the released dataset.")
    selected = set(args.case) or known
    for case in manifest:
        if case["case_id"] in selected:
            try:
                verify_reference((ROOT / case["reference"]).read_bytes(), case["sha256"], case["case_id"])
                if "model_reference" in case:
                    verify_reference((ROOT / case["model_reference"]).read_bytes(), case["model_reference_sha256"],
                                     "the redacted model input", rgb_hash=case["model_reference_rgb_sha256"],
                                     size=(case["width"], case["height"]))
            except (OSError, ValueError) as error:
                parser.error(f"{error}. Run prepare_references.py.")
    policy = plan_for(selected)
    batch = ROOT / "runs" / args.run
    batch.mkdir(parents=True, exist_ok=True)
    with (batch / "generation.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as exc:
            raise SystemExit(f"Generation is already running for {args.run}") from exc
        run_batch(batch, policy, args.workers)


if __name__ == "__main__":
    main()
