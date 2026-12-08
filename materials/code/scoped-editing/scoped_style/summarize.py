"""Report paired scope preservation without pooling after seeing the results."""
from pathlib import Path
from math import comb
import json

ROOT=Path(__file__).resolve().parent
ARMS=("spec","prompt")
read=lambda path:json.loads(path.read_text())


def statistics(rows, metric):
    counts={arm:{"yes":0,"n":0} for arm in ARMS}
    for row in rows:
        value=row[metric]
        if value is not None:
            item=counts[row["arm"]]
            item["n"]+=1
            item["yes"]+=bool(value)
    return counts


def exact(discordant_a,discordant_b):
    n=discordant_a+discordant_b
    return min(1,2*sum(comb(n,k) for k in range(min(discordant_a,discordant_b)+1))/2**n)


def main():
    tasks=read(ROOT/"tasks.json")
    rows=[]
    for task in tasks:
        for arm in ARMS:
            path=ROOT/"typed_edit/runs"/task["id"]/arm
            score=read(path/"score.json")
            attempt=read(path/"attempt.json")
            pixels=score.get("pixels",{})
            rows.append({"task":task["id"],"arm":arm,"route":attempt.get("route"),"tokens":attempt["completion_tokens"],
                         **{key:score[key] for key in ("rendered","targetAttained","unintendedChange","fullSuccess")},
                         "outsidePixels":pixels.get("outside"),"decoys":pixels.get("protectedRegions"),
                         "semanticChange":score.get("semanticChange"),"changedGeometry":score.get("changedGeometry"),
                         "faults":score.get("faults",[]),
                         "failedTargets":[check for check in score.get("targetChecks",[]) if not check["pass"]]})
    summaries={metric:statistics(rows,metric) for metric in ("fullSuccess","targetAttained","unintendedChange","rendered")}
    by_pair={item["id"]:{r["arm"]:r for r in rows if r["task"]==item["id"]} for item in tasks}
    matched=[pair for pair in by_pair.values() if all(r["targetAttained"] for r in pair.values())]
    common_drift=statistics([r for pair in matched for r in pair.values()],"unintendedChange")
    wins=sum(pair["spec"]["fullSuccess"] and not pair["prompt"]["fullSuccess"] for pair in by_pair.values())
    losses=sum(pair["prompt"]["fullSuccess"] and not pair["spec"]["fullSuccess"] for pair in by_pair.values())
    drift_win=sum(not pair["spec"]["unintendedChange"] and pair["prompt"]["unintendedChange"] for pair in matched)
    drift_loss=sum(not pair["prompt"]["unintendedChange"] and pair["spec"]["unintendedChange"] for pair in matched)
    body={"metrics":summaries,"sharedTargetDrift":common_drift,
          "pairedComplete":{"specOnly":wins,"promptOnly":losses,"ties":len(tasks)-wins-losses,"exactTwoSidedP":exact(wins,losses)},
          "matchedPreservation":{"specOnly":drift_win,"promptOnly":drift_loss,"exactTwoSidedP":exact(drift_win,drift_loss)},
          "attempts":rows}
    (ROOT/"results.json").write_text(json.dumps(body,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({name:value for name,value in body.items() if name!="attempts"},ensure_ascii=False))


if __name__=="__main__":
    main()
