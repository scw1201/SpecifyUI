"""Pair a bounded SPEC visual edit plan with matched natural-language planning."""

from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import argparse
import json
import os
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/"external_edit"))
from run import BUDGET, apply_code, dump, model, read

PROPERTY_TYPES={
    "background-color": r"#[0-9A-Fa-f]{6}",
    "color": r"#[0-9A-Fa-f]{6}",
    "border-radius": r"(?:[0-9]|1[0-6])px",
}
SHARED=(
    "Make the single requested local paint edit in the supplied runnable React interface. "
    "Keep the original JSX tree geometry, text, defaults, state and interactions. Unrelated siblings may share CSS classes "
    "or component definitions, so preserve their existing visual appearance. Resolve the intended element from the live named DOM and source. "
    "Do not add visible content, use tools, or depend on new packages or external assets."
)
SPEC=(
    'Return one JSON object: {"edits":[{"anchor":"observed-ID","values":{"background-color":"#123456","color":"#ffffff","border-radius":"8px"}}]}. '
    'Use only explicitly requested properties, with six-digit hex RGB and integer radius in px. '
    'Include every requested element exactly once. Use exact bare data-spec IDs from the current DOM, not CSS selectors. '
    'The compiler sets only listed properties on those elements. Do not include rationale.'
)
DIRECT=(
    "Return a concise natural-language implementation plan naming actual target elements, exact requested values, "
    "and how you will preserve similar controls outside the scope. Do not return code, JSON or use tools."
)
DELIVERY=(
    "Implement the requested edit now in the JSX. Return one JSON object with a replacements list of "
    "{old,new} records whose old substring occurs once, or a jsx string containing the full edited module. "
    "The original stylesheet is already loaded. A small inline style or React style element may be used. "
    "Apply only the task instructions and preserve all unrelated controls. Do not change or use any external assets."
)


def validate(raw,state):
    plan=json.loads(raw)
    if not isinstance(plan,dict) or set(plan)!={"edits"} or not isinstance(plan["edits"],list) or not plan["edits"]:
        raise ValueError("Expected one nonempty edits array")
    seen=set()
    for item in plan["edits"]:
        if not isinstance(item,dict) or set(item)!={"anchor","values"}:
            raise ValueError("Expected anchor and values")
        anchor,values=item["anchor"],item["values"]
        if (not isinstance(anchor,str) or not re.fullmatch(r"[\w-]+",anchor) or
                anchor in seen or state.get(anchor,{}).get("count")!=1):
            raise ValueError(f"Anchor must be a unique observed stable ID: {anchor!r}")
        if not isinstance(values,dict) or not values or not all(
                name in PROPERTY_TYPES and isinstance(value,str) and re.fullmatch(PROPERTY_TYPES[name],value)
                for name,value in values.items()):
            raise ValueError(f"Unsupported values for {anchor}; use only requested RGB colors and radius in px")
        seen.add(anchor)
    return plan


def compile_style(plan):
    rules=[]
    for item in plan["edits"]:
        fragment=";".join(f"{prop}:{value}!important" for prop,value in item["values"].items())
        rules.append(f'[data-spec="{item["anchor"]}"]{{{fragment}}}')
    return "\n".join(rules)+"\n"


def run(task,arm):
    key=task["id"]
    folder=ROOT/"typed_edit"/"runs"/key/arm
    folder.mkdir(parents=True,exist_ok=True)
    if (folder/"attempt.json").is_file():
        return key,arm,read(folder/"attempt.json")["generated"]
    source=ROOT/"fixtures"/task["page"]
    validation=ROOT/"validation"/key
    image=validation/"baseline.png"
    state=read(validation/"baseline.json")["nodes"]
    jsx=(source/"App.jsx").read_text()
    css=(source/"source.css").read_text()
    instruction=task["instruction"]
    context=f"\nEdit instruction\n{instruction}\nNamed visible DOM\n"+json.dumps(state,ensure_ascii=False)+f"\nReact JSX\n{jsx}\nOriginal CSS\n{css}"
    status={"task":key,"arm":arm,"output_cap":BUDGET,"generated":False,"completion_tokens":0}
    diagnostic=""
    try:
        for step in ("plan","plan-repair"):
            raw,spent=model(folder,step,SHARED+"\n"+(SPEC if arm=="spec" else DIRECT)+context+diagnostic,4096,image)
            status["completion_tokens"]+=spent
            try:
                plan=validate(raw,state) if arm=="spec" else raw.strip()
                if not plan:
                    raise ValueError("Empty natural-language plan")
                dump(folder/"plan.json",plan)
                break
            except (ValueError,TypeError) as error:
                diagnostic="\nThe response format was rejected. Correct it once: "+str(error)
                if step=="plan-repair":
                    raise
        if arm=="spec":
            (folder/"App.jsx").write_text(jsx)
            (folder/"layout.css").write_text(compile_style(plan))
            try:
                check=subprocess.run(["node","bench.mjs","--candidate",key],cwd=ROOT,text=True,capture_output=True,timeout=55)
                (folder/"guard.log").write_text(check.stdout+check.stderr)
                accepted=check.returncode==0 and read(folder/"guard.json")["fullSuccess"]
            except subprocess.TimeoutExpired as error:
                (folder/"guard.log").write_text(str(error))
                accepted=False
            if accepted:
                status.update(generated=True,route="compiled_style")
                return key,arm,True
            (folder/"compiler-candidate.css").write_text(compile_style(plan))
        (folder/"layout.css").write_text("")
        status["route"]="react_generation"
        diagnostic=""
        for step in ("code","code-repair"):
            raw,spent=model(folder,step,SHARED+"\n"+DELIVERY+context+"\nPlanning output\n"+json.dumps(plan,ensure_ascii=False)+diagnostic,
                            BUDGET-status["completion_tokens"],image)
            status["completion_tokens"]+=spent
            try:
                updated=apply_code(raw,jsx)
                (folder/"App.jsx").write_text(updated)
                parsed=subprocess.run(["node",str(ROOT/"compile.cjs"),str(folder/"App.jsx")],capture_output=True,text=True)
                if parsed.returncode:
                    raise ValueError(parsed.stderr)
                status["generated"]=True
                break
            except (KeyError,ValueError,TypeError,AttributeError) as error:
                diagnostic="\nThe JSX failed format or compile validation. Correct it once: "+str(error)
                if step=="code-repair":
                    raise
    except (ValueError,RuntimeError,TypeError,subprocess.TimeoutExpired) as error:
        status["error"]=f"{type(error).__name__}: {error}"
    finally:
        dump(folder/"attempt.json",status)
    return key,arm,status["generated"]


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--workers",type=int,default=8)
    parser.add_argument("tasks", nargs="*", help="Limit generation to listed task IDs")
    args=parser.parse_args()
    if not os.environ.get("SPECIFYUI_MODEL_URL"):
        parser.error("Set SPECIFYUI_MODEL_URL before starting generation.")
    tasks=read(ROOT/"tasks.json")
    if set(args.tasks) - {task["id"] for task in tasks}:
        parser.error("Unknown task IDs.")
    tasks = [task for task in tasks if not args.tasks or task["id"] in args.tasks]
    for task in tasks:
        baseline = ROOT / "validation" / task["id"]
        if not (baseline / "baseline.json").is_file() or not (baseline / "baseline.png").is_file():
            parser.error("Run node bench.mjs --validate for the selected tasks first.")
    jobs=[(task,arm) for task in tasks for arm in ("spec","prompt")]
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures=[pool.submit(run,task,arm) for task,arm in jobs]
        for future in as_completed(futures):
            print(*future.result(),flush=True)
