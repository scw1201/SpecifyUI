import csv
import json
from pathlib import Path
import random

ROOT = Path(__file__).parent.resolve()
ARMS = ("spec", "prompt")
FIELDS = ("fullSuccess", "targetAttained", "unintendedChange")
LABELS = {
    "fullSuccess": "完整编辑成功率", "targetAttained": "目标达成率",
    "unintendedChange": "非预期改动率",
}


def rate(rows, key):
    values = [row[key] for row in rows if row[key] is not None]
    return {"n": sum(values), "denominator": len(values),
            "rate": sum(values) / len(values) if values else None}


def paired_interval(rows, key):
    pages = sorted({row["page"] for row in rows})
    strata = {page: {arm: [row[key] for row in rows if row["page"] == page and row["arm"] == arm
                          and row[key] is not None] for arm in ARMS} for page in pages}
    rng = random.Random(20261120)
    samples = []
    for _ in range(10000):
        resample = rng.choices(pages, k=len(pages))
        values = {arm: [value for page in resample for value in strata[page][arm]] for arm in ARMS}
        if all(values.values()):
            samples.append(sum(values["spec"]) / len(values["spec"]) -
                           sum(values["prompt"]) / len(values["prompt"]))
    if not samples:
        return None
    samples.sort()
    return [samples[int((len(samples)-1)*q)] for q in (0.025,0.975)]


def format_rate(value):
    if value["rate"] is None:
        return "不可估计"
    return f'{value["n"]}/{value["denominator"]}（{100*value["rate"]:.1f}%）'


def read(path):
    return json.loads(path.read_text())


def main():
    tasks = read(ROOT / "tasks.json")
    out = ROOT / "typed_edit"
    rows = []
    for task in tasks:
        for arm in ARMS:
            folder = out / "runs" / task["id"] / arm
            score, attempt = (read(folder/f"{name}.json") for name in ("score","attempt"))
            rows.append(dict(id=task["id"],page=task["page"],scope=task["scope"],arm=arm,
                             route=attempt.get("route",""),rendered=score["rendered"],
                             output_tokens=attempt["completion_tokens"],
                             **{key:score[key] for key in FIELDS},
                             failed_targets=[item["rule"] for item in score.get("checks",[]) if not item["pass"]],
                             regressions=score.get("regressions",[]),issue=score.get("issue") or attempt.get("error")))
    assert len(rows) == len(tasks)*len(ARMS)
    lines = ["# Redux 与 Material UI 样例编辑复验", "",
             f"{len({task['page'] for task in tasks})} 个页面，{len(tasks)} 条预先冻结的题目，{len(rows)} 次尝试。"
             "两组使用同一 Qwen3.8-Flash 和原始任务、代码、DOM 与截图。"
             "非预期改动按成功渲染的结果计。完整成功率区间按页面成对重采样。", ""]
    summary = {}
    groups = [("overall","总体", lambda row:True),
              ("global","全局",lambda row:row["scope"]=="global"),
              ("G1","全局双列比例",lambda row:row["id"].endswith("-G1")),
              ("G2","全局完整区重排及迁移",lambda row:row["id"].endswith("-G2")),
              ("G2_transfer","G2 中的跨区迁移",lambda row:row["id"] in {"F45-G2"}),
              ("R1","区域重排",lambda row:row["scope"]=="regional")]
    for key,title,include in groups:
        subset = [row for row in rows if include(row)]
        report = summary[key] = {}
        lines.extend([f"## {title}","", "| 指标 | SPEC | 自然语言 | 差值（百分点） |",
                      "| --- | ---: | ---: | ---: |"])
        for metric in FIELDS:
            scores={arm:rate([r for r in subset if r["arm"]==arm],metric) for arm in ARMS}
            s,p = (scores[arm]["rate"] for arm in ARMS)
            delta = s-p if s is not None and p is not None else None
            report[metric] = {**scores,"delta":delta}
            if metric=="fullSuccess":
                report[metric]["ci95"] = paired_interval(subset,metric)
            display = f"{delta*100:+.1f}" if delta is not None else "不可估计"
            lines.append(f"| {LABELS[metric]} | {format_rate(scores['spec'])} | {format_rate(scores['prompt'])} | {display} |")
        renders = {arm:sum(row["rendered"] for row in subset if row["arm"]==arm) for arm in ARMS}
        report["rendered"] = renders
        pairs = {row["id"]:{arm:next(r["fullSuccess"] for r in subset if r["id"]==row["id"] and r["arm"]==arm)
                            for arm in ARMS} for row in subset if row["arm"]=="spec"}
        wins = sum(p["spec"] and not p["prompt"] for p in pairs.values())
        losses = sum(p["prompt"] and not p["spec"] for p in pairs.values())
        report["pairs"] = {"wins":wins,"losses":losses,"ties":len(pairs)-wins-losses}
        lo,hi = report["fullSuccess"]["ci95"]
        lines.extend(["", f"完整成功净胜配对 {wins}，净负配对 {losses}。成对差值 95% 区间 [{lo*100:+.1f}, {hi*100:+.1f}] 个百分点。",
                      f"成功渲染为 SPEC {renders['spec']}/{len(pairs)}，自然语言 {renders['prompt']}/{len(pairs)}。", ""])
    lines.extend(["[逐次结果](attempt-results.csv) · [冻结协议](../PROTOCOL.md)"])
    (out/"results.json").write_text(json.dumps({"summary":summary,"attempts":rows},ensure_ascii=False,indent=2)+"\n")
    with (out/"attempt-results.csv").open("w",newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows({key:json.dumps(value, ensure_ascii=False) if isinstance(value,list) else value
                          for key,value in row.items()} for row in rows)
    (out/"RESULTS.md").write_text("\n".join(lines)+"\n")


if __name__ == "__main__":
    main()
