"""Recompute statistics from the packaged experiment tables without inference."""

import csv
import json
from collections import Counter
from decimal import Decimal
from pathlib import Path

import numpy as np
from scipy import stats

from design2code.score import ARMS, METRICS, paired_metrics


ROOT = Path(__file__).resolve().parent.parent
METHODS = ("SpecifyUI", "Stitch+ChatGPT")


def csv_rows(path):
    with (ROOT / path).open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def json_file(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def holm(values):
    order = np.argsort(values)
    ordered = np.asarray(values)[order]
    adjusted = np.empty_like(ordered)
    adjusted[order] = np.minimum(1, np.maximum.accumulate(ordered * np.arange(len(order), 0, -1)))
    return adjusted


def exact_signed_rank(differences):
    nonzero = differences[differences != 0]
    ranks = stats.rankdata(abs(nonzero), method="average")
    positive = ranks[nonzero > 0].sum()
    total = ranks.sum()
    sums = np.array([0.0])
    for rank in ranks:
        sums = np.concatenate([sums, sums + rank])
    observed = abs(positive - total / 2)
    p_value = np.mean(abs(sums - total / 2) >= observed - 1e-12)
    return {"nonzero_pairs": len(nonzero), "W": float(min(positive, total - positive)), "p": float(p_value)}


def questionnaires():
    responses = csv_rows("questionnaire/responses.csv")
    items = csv_rows("questionnaire/items.csv")
    groups = {}
    for row in responses:
        key = (row["questionnaire"], row["item_id"], row["workflow"])
        group = groups.setdefault(key, {})
        participant = row["participant_id"]
        score = int(row["score"])
        if participant in group or not 1 <= score <= 7:
            raise ValueError(f"Invalid questionnaire record for {key}")
        group[participant] = score
    results = {}
    for item in items:
        rq, item_id = item["questionnaire"], item["item_id"]
        a, b = (groups[rq, item_id, method] for method in METHODS)
        if a.keys() != b.keys() or len(a) != 16:
            raise ValueError(f"Invalid questionnaire pairs for {item_id}")
        first, second = (np.array([scores[pid] for pid in sorted(a)]) for scores in (a, b))
        test = stats.ttest_rel(first, second)
        results.setdefault(rq, []).append({
            "item_id": item_id, "measure": item["measure_key"],
            "label": item["label_en"], "pairs": len(a),
            "means": {method: float(scores.mean()) for method, scores in zip(METHODS, (first, second))},
            "paired_t": {"t": float(test.statistic), "p": float(test.pvalue),
                         "dz": float(test.statistic / np.sqrt(len(a)))},
            "signed_rank": exact_signed_rank(first - second),
        })
    for family in results.values():
        for name in ("paired_t", "signed_rank"):
            for row, adjusted in zip(family, holm([row[name]["p"] for row in family])):
                row[name]["holm_p"] = float(adjusted)
    for row in csv_rows("questionnaire/rq2_counts.csv"):
        counts = Counter(groups["RQ2", row["item_id"], row["workflow"]].values())
        if [counts[score] for score in range(1, 8)] != [int(row[f"score_{score}"]) for score in range(1, 8)]:
            raise ValueError(f"RQ2 counts differ for {row['item_id']}")
    return results


def design2code():
    rows = csv_rows("design2code/scores.csv")
    expected = json_file("design2code/summary.json")
    for row in rows:
        for arm in ARMS:
            for status in ("compiled", "rendered"):
                field = f"{arm}_{status}"
                row[field] = row[field] == "True"
            for metric in METRICS:
                field = f"{arm}_{metric}"
                row[field] = float(row[field]) if row[field] else None
    subsets = {"full": rows, "outside_prompt_development": [row for row in rows
               if row["prompt_development"] == "False"]}
    result = {}
    for name, subset in subsets.items():
        paired = sum(all(row[f"{arm}_rendered"] for arm in ARMS) for row in subset)
        coverage = {arm: {field: sum(row[f"{arm}_{field}"] for row in subset)
                          for field in ("compiled", "rendered")} for arm in ARMS}
        extracted = sum(row["shared_extraction"] == "True" for row in subset)
        scores = paired_metrics(subset)
        section = expected["cohorts"][name]
        common = {"pages": len(subset), "paired_pages": paired, "coverage": coverage,
                  "shared_extraction": extracted}
        if any(value != section[key] for key, value in common.items()):
            raise ValueError(f"Design2Code coverage differs for {name}")
        for metric, values in scores.items():
            for key, value in values.items():
                if not np.allclose(value, section["paired_metrics"][metric][key], rtol=0, atol=1e-12):
                    raise ValueError(f"Design2Code summary differs for {name}/{metric}/{key}")
        result[name] = {**common, "paired_metrics": scores}
    return result


def scoped_editing():
    rows = csv_rows("scoped-editing/attempts.csv")
    expected = json_file("scoped-editing/summary.json")
    results = {}
    for row in rows:
        by_workflow = results.setdefault(row["cohort"], {})
        bucket = by_workflow.setdefault(row["workflow"], dict.fromkeys(
            ("attempted", "rendered", "full_success", "target_attained", "unintended_change"), 0))
        bucket["attempted"] += 1
        for key in ("rendered", "full_success", "target_attained", "unintended_change"):
            bucket[key] += row[key] == "True"
    if results != expected:
        raise ValueError("Scoped-editing results differ from the released summary")
    return results


def gateway_timing():
    requests = csv_rows("scoped-editing/request-timing.csv")
    attempts = csv_rows("scoped-editing/attempt-timing.csv")
    identity = ("cohort", "task_id", "workflow")
    timing = {}
    for row in requests:
        key = tuple(row[name] for name in identity)
        by_stage = timing.setdefault(key, {})
        elapsed = Decimal(row["elapsed_seconds"]) if row["elapsed_seconds"] else None
        if row["stage"] in by_stage or (row["receipt_status"] == "recorded") != (elapsed is not None):
            raise ValueError("Invalid gateway timing stage")
        by_stage[row["stage"]] = elapsed
    attempt_keys = {tuple(row[name] for name in identity) for row in csv_rows("scoped-editing/attempts.csv")}
    if timing.keys() != attempt_keys or len(attempts) != len(attempt_keys):
        raise ValueError("Gateway timing coverage differs from the scored attempts")
    for row in attempts:
        measured = timing[tuple(row[name] for name in identity)].values()
        elapsed = [value for value in measured if value is not None]
        subtotal = sum(elapsed, Decimal(0))
        complete = len(elapsed) == len(measured)
        if len(elapsed) != int(row["timed_requests"]) or len(measured) != int(row["requests"]) or (
                Decimal(row["recorded_gateway_seconds"]) != subtotal or
                (Decimal(row["total_gateway_seconds"]) if row["total_gateway_seconds"] else None) !=
                (subtotal if complete else None)):
            raise ValueError("Gateway attempt subtotal differs from its request durations")
    return {"attempts": len(attempts), "requests": len(requests),
            "timed_requests": sum(bool(row["elapsed_seconds"]) for row in requests)}


def session_timing():
    rows = csv_rows("timing/sessions.csv")
    expected = json_file("timing/summary.json")
    cells = Counter((row["task"], row["workflow"]) for row in rows)
    if len(rows) != 32 or dict(cells) != {(task, method): 8 for task in ("Task I", "Task II") for method in METHODS}:
        raise ValueError("Unexpected user-study timing design")
    for row in rows:
        if Decimal(row["initial_seconds"]) + Decimal(row["refinement_seconds"]) != Decimal(row["total_seconds"]):
            raise ValueError("Session total differs from the sum of its phases")
    phases = {}
    for phase in ("initial", "refinement", "total"):
        field = phase + "_seconds"
        participants = {}
        for row in rows:
            pair = participants.setdefault(row["participant_id"], {})
            if row["workflow"] in pair:
                raise ValueError("Repeated timing workflow for one participant")
            pair[row["workflow"]] = (row["task"], float(row[field]))
        if len(participants) != 16 or any(set(pair) != set(METHODS) or
               pair[METHODS[0]][0] == pair[METHODS[1]][0] for pair in participants.values()):
            raise ValueError("Unexpected participant timing pairs")
        pairs = [tuple(pair[method] for method in METHODS) for pair in participants.values()]
        signed_task = [1 if a[0] == "Task II" else -1 for a, _ in pairs]
        differences = np.array([a[1] - b[1] for a, b in pairs])
        predictors = np.column_stack((np.ones(len(pairs)), signed_task))
        coefficients, residuals, _, _ = np.linalg.lstsq(predictors, differences, rcond=None)
        df = len(pairs) - 2
        inv_xtx = np.linalg.inv(predictors.T @ predictors)
        standard_error = np.sqrt(residuals.item() / df * inv_xtx[0, 0])
        estimate = coefficients[0]
        low, high = estimate + stats.t.ppf([0.025, 0.975], df) * standard_error
        groups = []
        for task in ("Task I", "Task II"):
            for method in METHODS:
                scores = np.array([float(row[field]) for row in rows
                                   if (row["task"], row["workflow"]) == (task, method)])
                groups.append({"task": task, "tool": method, "n": len(scores),
                               "mean": float(scores.mean()), "sd": float(scores.std(ddof=1))})
        phases[phase] = {"estimate": float(estimate), "ci95": [float(low), float(high)],
                         "p": float(2 * stats.t.sf(abs(estimate / standard_error), df)), "groups": groups}
    for phase, adjusted in zip(phases, holm([row["p"] for row in phases.values()])):
        result = phases[phase]
        result["p_holm"] = float(adjusted)
        archived = expected["phases"][phase]
        if any(not np.allclose(result[key], archived[key], atol=1e-10, rtol=0)
               for key in ("estimate", "ci95", "p", "p_holm")):
            raise ValueError(f"Session timing contrast differs for {phase}")
        for observed, reference in zip(result["groups"], archived["groups"]):
            if any(observed[k] != reference[k] for k in ("task", "tool", "n")) or any(
                    not np.isclose(observed[k], reference[k], atol=1e-10, rtol=0) for k in ("mean", "sd")):
                raise ValueError(f"Session timing summary differs for {phase}")
    return {"sessions": len(rows), "phases": phases}


if __name__ == "__main__":
    print(json.dumps({"questionnaires": questionnaires(), "design2code": design2code(),
                      "scoped_editing": scoped_editing(), "gateway_timing": gateway_timing(),
                      "session_timing": session_timing()},
                     indent=2, allow_nan=False))
