import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from scoped_edit import code_prompt, compiled_layout, current_state
from sequence_plan import plan_prompt, validate_plan

ROOT = Path(__file__).parent.resolve()
CALL = ROOT.parents[1] / "model_call.py"
BUDGET = 32768


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def model(directory, name, prompt, cap, image=None):
    output = directory / (name + ".raw")
    args = [sys.executable, str(CALL), "--max-tokens", str(cap), "-o", str(output)]
    if image:
        args.extend(["-i", str(image)])
    args.append("-")
    response_path = output.with_suffix(".response.json")
    if not response_path.is_file():
        reply = subprocess.run(args, input=prompt, cwd=directory,
                               capture_output=True, text=True, timeout=520)
        (directory / (name + ".log")).write_text(reply.stdout + reply.stderr)
        if reply.returncode:
            raise RuntimeError(f"{name} model request failed")
    meta = json.loads(response_path.read_text())
    if meta["finish_reason"] != "stop":
        raise RuntimeError(f"{name} incomplete: {meta['finish_reason']}")
    raw = output.read_text().strip()
    match = re.fullmatch(r"```[^\n]*\n(.*?)\n```", raw, re.S)
    return (match.group(1).strip() if match else raw), meta["usage"]["completion_tokens"]


def apply_code(raw, source):
    output = json.loads(raw)
    if isinstance(output, list):
        replacements = output
    elif isinstance(output, dict):
        if isinstance(output.get("jsx"), str):
            return output["jsx"]
        replacements = output["replacements"]
    else:
        raise ValueError("Expected a JSX object or an array of replacements")
    if not replacements:
        raise ValueError("Empty replacements")
    result = source
    for item in replacements:
        old, new = item["old"], item["new"]
        if not old or result.count(old) != 1:
            raise ValueError(f"Replacement anchor is absent or ambiguous: {old[:90]}")
        result = result.replace(old, new, 1)
    return result


def read(path):
    return json.loads(path.read_text())


def compile_candidate(directory, fixture, task):
    operation = read(directory / "plan.json")["operations"]
    if len(operation) != 1 or operation[0]["op"] not in ("stack","relocate"):
        return False
    relative = directory.relative_to(ROOT)
    outcome = subprocess.run(
        ["node", "compile-intent.mjs", str(relative), str(fixture.relative_to(ROOT))],
        cwd=ROOT, text=True, capture_output=True, timeout=30,
    )
    if outcome.returncode:
        dump(directory / "compile-guard.json", {"accepted":False, "errors":[outcome.stderr.strip()]})
        return False
    outcome = subprocess.run(
        ["node", "inspect-intent.mjs", task["id"], task["page"], str(relative)],
        cwd=ROOT, text=True, capture_output=True, timeout=35,
    )
    if outcome.returncode:
        dump(directory / "compile-guard.json", {"accepted":False, "errors":[outcome.stderr.strip()]})
        return False
    return read(directory / "compile-guard.json")["accepted"]


def run(task, arm):
    directory = ROOT / "typed_edit" / "runs" / task["id"] / arm
    directory.mkdir(parents=True,exist_ok=True)
    record = directory / "attempt.json"
    if record.is_file():
        return task["id"], arm, read(record)["generated"]
    fixture = ROOT / "fixtures" / task["page"]
    source = (fixture / "App.jsx").read_text()
    style = (fixture / "source.css").read_text()
    state = current_state(read(fixture / "scoring-baseline.json"))
    status = {"task":task["id"],"arm":arm,"generated":False,"output_cap":BUDGET}
    spent = 0
    try:
        prompt = plan_prompt(task,state,source,style,arm)
        diagnostic = ""
        for stage in ("plan", "plan-repair"):
            raw, used = model(directory,stage,prompt+diagnostic,4096)
            spent += used
            try:
                plan = validate_plan(raw,state,arm)
                status.update(plan_valid=True,plan_repair_used=stage=="plan-repair")
                dump(directory/"plan.json",plan)
                break
            except (ValueError,TypeError) as error:
                diagnostic = "\nCorrect the format once. Validation diagnostic: " + str(error)
                (directory / f"{stage}.diagnostic.txt").write_text(diagnostic+"\n")
                if stage == "plan-repair":
                    raise

        layout = compiled_layout(plan) if arm=="spec" else {}
        status["compiled_layout_groups"] = len(layout)
        (directory/"layout.css").write_text("\n".join(layout.values()))
        if arm == "spec":
            try:
                compiled = compile_candidate(directory,fixture,task)
            except subprocess.TimeoutExpired as error:
                dump(directory/"compile-guard.json",{"accepted":False,"errors":[str(error)]})
                compiled = False
            if compiled:
                (directory/"App.jsx").write_bytes((directory/"compiled.jsx").read_bytes())
                status.update(generated=True,route="source_compiler")
                return task["id"], arm, True
        status["route"] = "react_generation"
        prompt = code_prompt(task,state,source,style,arm,plan,layout)
        diagnostic = ""
        for stage in ("code", "code-repair"):
            if BUDGET-spent < 512:
                raise RuntimeError("Insufficient completion budget for code stage")
            raw, used = model(directory,stage,prompt+diagnostic,BUDGET-spent,fixture/"baseline.png")
            spent += used
            try:
                updated = apply_code(raw,source)
                if updated == source:
                    raise ValueError("No change")
                output = directory / "App.jsx"
                output.write_text(updated)
                parsed = subprocess.run(["node",str(ROOT/"compile.cjs"),str(output)],capture_output=True,text=True)
                if parsed.returncode:
                    raise ValueError(parsed.stderr)
                status.update(generated=True,repair_used=stage=="code-repair")
                break
            except (ValueError,TypeError,KeyError,AttributeError) as error:
                diagnostic = "\nCorrect the original response once. Validation diagnostic: " + str(error)
                (directory / f"{stage}.diagnostic.txt").write_text(diagnostic+"\n")
                if stage == "code-repair":
                    raise
    except (RuntimeError,ValueError,TypeError,subprocess.TimeoutExpired) as error:
        status["error"] = f"{type(error).__name__}: {error}"
    finally:
        status["completion_tokens"] = spent
        dump(record,status)
    return task["id"], arm, status["generated"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers",type=int,default=8)
    parser.add_argument("--arm", choices=("spec","prompt","both"), default="both")
    parser.add_argument("tasks",nargs="*")
    args = parser.parse_args()
    if not os.environ.get("SPECIFYUI_MODEL_URL"):
        parser.error("Set SPECIFYUI_MODEL_URL before starting generation.")
    if not (ROOT / "validation/verified.json").is_file():
        parser.error("Run the scoring baseline validation first")
    tasks = read(ROOT/"tasks.json")
    known = {task["id"] for task in tasks}
    if set(args.tasks)-known:
        parser.error("Unknown task IDs")
    jobs = [(task, arm) for task in tasks if not args.tasks or task["id"] in args.tasks
            for arm in (("spec","prompt") if args.arm=="both" else (args.arm,))]
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        pending = [pool.submit(run,task,arm) for task,arm in jobs]
        for future in as_completed(pending):
            task,arm,success = future.result()
            print(task,arm,"generated" if success else "failed",flush=True)


if __name__ == "__main__":
    main()
