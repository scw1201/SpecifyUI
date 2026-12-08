import { chromium } from "playwright";
import { createServer } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import { measure } from "./measure.mjs";

const [task, id, directory] = process.argv.slice(2);
const load = async path => JSON.parse(await readFile(path,"utf8"));
const fixture = (await load("cases.json")).find(item=>item.id===id);
const {operations:[op], retain} = await load(`${directory}/plan.json`);
const root = `fixtures/${id}/scoring-baseline`;
const original = await load(root+".json");
const fixed = Object.keys(retain).filter(key=>retain[key]==="fixed");
const ids = Object.keys(original.nodes);
const server = await createServer({cacheDir:`.vite-cache/inspection-${task}`,server:{host:"127.0.0.1"},logLevel:"error"});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath:process.env.SPECIFYUI_CHROME,headless:true,
});
const page = await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:"reduce"});
const errors = [];
page.on("pageerror",error=>errors.push(error.message));
await page.route("**/*",route=>{
  const address = route.request().url();
  if (address.startsWith(url)||address.startsWith("data:")||address.startsWith("blob:")) return route.continue();
  errors.push("unexpected external request");
  return route.abort();
});
const same = (a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sorted = list=>list.map(value=>JSON.stringify(value)).sort();
const near = (x,y)=>Math.abs(x-y)<=1;
const inOwner = (view, owner,node)=>view.nodes[node]?.ancestors.slice(1).includes(view.nodes[owner]?.ancestors[0]);
try {
  await page.goto(`${url}?fixture=${id}&task=${task}&arm=spec&typed=1&candidate=1`);
  const output = `${directory}/compiled.png`;
  const view = await measure(page,fixture,{fixed},ids,output,root+".png");
  await writeFile(`${directory}/compiled-observed.json`,JSON.stringify(view,null,2)+"\n");
  if (view.horizontalOverflow || !view.interaction) errors.push("overflow or interaction changed");
  const order = op.op==="stack" ? op.members : [op.after,op.node,op.before].filter(Boolean);
  for (const key of ids) {
    const node = view.nodes[key], before = original.signatures[key], after = view.signatures[key];
    if (!node || node.num!==1 || !after) {
      errors.push("lost or duplicated anchor "+key);
      continue;
    }
    // Ownership changes affect ancestor summaries. Their moved child and the
    // unaffected peers are checked individually, and the AST compiler keeps
    // their source intact.
    const ancestor = op.op==="relocate" &&
      inOwner(original,key,op.node)!==inOwner(view,key,op.node);
    if (!ancestor &&
        (!same(sorted(before.texts),sorted(after.texts)) ||
         !same(sorted(before.controls),sorted(after.controls)) ||
         !same(before.table,after.table))) errors.push("semantic change "+key);
    if (retain[key]==="flow" && (!same(before.style,after.style) ||
        !near(node.width,original.nodes[key].width) || !near(node.height,original.nodes[key].height) ||
        before.internals.length!==after.internals.length ||
        before.internals.some(([anchor,...boxes])=>{
          const mapped = after.internals.find(item=>item[0]===anchor);
          return !mapped || boxes.some((box,index)=>!near(box,mapped[index+1]));
        }))) {
      errors.push("flow geometry changed "+key);
    }
  }
  for (const key of fixed) {
    const observed = view.fixedPixels[key], before = original.nodes[key], now = view.nodes[key];
    if (!observed || observed[5] || !now || !["x","y","width","height"].every(side=>near(before[side],now[side]))) {
      errors.push("fixed paint or position changed "+key);
    }
  }
  for (const [index,key] of order.entries()) {
    const node = view.nodes[key], prev = index ? view.nodes[order[index-1]] : null;
    if (!node || !node.width || !node.height || (index && (!prev || node.y < prev.bottom-1 ||
        view.domOrder.indexOf(key)<=view.domOrder.indexOf(order[index-1]) ||
        op.gapPx!=null && !near(op.gapPx,node.y-prev.bottom)))) errors.push("unexpected stack geometry "+key);
  }
  if (op.op==="stack" && op.owner && !op.members.every(key=>inOwner(view,op.owner,key))) errors.push("stack left owner");
  if (op.op==="relocate" && inOwner(view,op.from,op.node)) errors.push("relocation stayed in source");
} catch(error) {
  errors.push(error.message);
} finally {
  await browser.close();
  await server.close();
}
await writeFile(`${directory}/compile-guard.json`,JSON.stringify({accepted:!errors.length,errors},null,2)+"\n");
