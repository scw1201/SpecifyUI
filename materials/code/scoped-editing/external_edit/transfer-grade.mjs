import { grade } from "./measure.mjs";

const stable = values => values.map(value=>JSON.stringify(value)).sort();
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);

function inside(view, owner, child) {
  const parent = view.nodes[owner], node = view.nodes[child];
  return parent?.num === 1 && node?.num === 1 &&
    node.ancestors.slice(1).includes(parent.ancestors[0]);
}

function removeCopies(target, moved) {
  const remaining = [...target];
  for (const value of moved) {
    const key = JSON.stringify(value);
    const index = remaining.findIndex(item=>JSON.stringify(item) === key);
    if (index < 0) return null;
    remaining.splice(index,1);
  }
  return remaining;
}

export function transferBindingIssues(baseline, config) {
  const entries = config.transfers ?? [];
  const issues = [];
  for (const {node,from} of entries) {
    if (!inside(baseline,from,node)) issues.push("missing source ownership:"+node);
    if (entries.some(other=>other.node!==node && inside(baseline,node,other.node))) {
      issues.push("overlapping moved anchors:"+node);
    }
    for (const [check, first, second] of config.checks) {
      if (check==="above" && second===node && config.fixed.includes(first) &&
          inside(baseline,first,from)) issues.push("fixed predecessor encloses source:"+first);
    }
  }
  return [...new Set(issues)];
}

/**
 * Compare retained content after debiting and crediting explicitly moved
 * subtrees. Movement authorization must come from the frozen task, not the
 * candidate diff. null destination means an independent, unnamed wrapper
 * whose position and membership are checked by the configured target rules.
 */
export function gradeWithTransfers(observed, baseline, config, ids, fixture) {
  if (!config.transfers?.length) return grade(observed,baseline,config,ids,fixture);
  const before = structuredClone(baseline), after = structuredClone(observed);
  const movedIds = new Set(config.transfers.map(move=>move.node));
  if (movedIds.size !== config.transfers.length ||
      [...movedIds].some(outer=>[...movedIds].some(inner=>inside(baseline,outer,inner)))) {
    throw new Error("Overlapping ownership transfer declarations");
  }
  const unfulfilled = [], failed = [];
  for (const { node, from, to } of config.transfers) {
    const a = baseline.signatures[node], b = observed.signatures[node];
    if (inside(observed,from,node)) {
      unfulfilled.push(node);
      continue;
    }
    const transferValid = a && b && inside(baseline,from,node) &&
      observed.nodes[node]?.num === 1 && !inside(observed,from,node) &&
      (to === null || inside(observed,to,node)) &&
      same(stable(a.texts),stable(b.texts)) && same(stable(a.controls),stable(b.controls));
    if (!transferValid) {
      failed.push(`ownership transfer:${node}`);
      continue;
    }
    for (const id of ids) {
      const had = inside(baseline,id,node), has = inside(observed,id,node);
      if (had === has) continue;
      const view = had ? before : after;
      const moved = had ? a : b;
      const owner = view.signatures[id];
      const texts = removeCopies(owner.texts,moved.texts);
      const controls = removeCopies(owner.controls,moved.controls);
      if (!texts || !controls) {
        failed.push(`ownership content accounting:${id}:${node}`);
        continue;
      }
      view.signatures[id] = {...owner,texts,controls};
    }
  }
  const base = grade(after,before,config,ids,fixture);
  if (unfulfilled.length) {
    base.unfulfilledTransfers = unfulfilled;
    base.targetAttained = false;
    base.fullSuccess = false;
  }
  if (failed.length) {
    base.regressions.push(...failed);
    base.unintendedChange = true;
    base.targetAttained = false;
    base.fullSuccess = false;
  }
  return base;
}
