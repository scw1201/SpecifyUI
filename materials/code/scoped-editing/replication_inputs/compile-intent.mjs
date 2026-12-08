import { readFile, writeFile } from "node:fs/promises";
import { compileRegion } from "../delivery_edit/jsx-transfer/regional.mjs";
import { compileTransfer } from "../delivery_edit/jsx-transfer/compile.mjs";
import { compileSiblingOrder } from "./sibling-order.mjs";

const [directory, fixture] = process.argv.slice(2);
const load = async path => JSON.parse(await readFile(path,"utf8"));
const {operations:[op]} = await load(`${directory}/plan.json`);
const baseline = await load(`${fixture}/scoring-baseline.json`);
const source = await readFile(`${fixture}/App.jsx`,"utf8");
try {
  let compiled;
  if (op.op === "stack") {
    const display = Object.fromEntries(Object.entries(baseline.signatures).map(([id,node])=>[id,node.style[0]]));
    try {
      compiled = compileSiblingOrder(source,op);
    } catch (error) {
      if (!op.owner || op.gapPx===null) throw error;
      compiled = compileRegion(source, {
        owner:op.owner, layout:"column", members:op.members, gap:op.gapPx,
        equal:false, cols:null, after:null,
      }, display);
    }
  } else if (op.op === "relocate" && op.after && op.before) {
    compiled = compileTransfer(source, {
      from:op.from, before:op.before, after:op.after, members:[op.node], gap:0,
    }, {
      paintSpace:0, stack:0, reserve:0,
      inlineMembers:/^inline/.test(baseline.signatures[op.node].style[0]) ? [op.node] : [],
    });
  } else {
    throw new Error("Operation delegated to React code generation");
  }
  await writeFile(`${directory}/compiled.jsx`, compiled);
} catch (error) {
  process.stderr.write(error.message);
  process.exitCode = 1;
}
