import { chromium } from "playwright";
import { createServer } from "vite";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { measure, targetCheck } from "./measure.mjs";
import { gradeWithTransfers as grade, transferBindingIssues } from "./transfer-grade.mjs";
import { rules } from "./rules.mjs";

const load = async path => JSON.parse(await readFile(path,"utf8"));
const save = async (path,data) => writeFile(path,JSON.stringify(data,null,2)+"\n");
const fixtures = await load("cases.json");
const tasks = await load("tasks.json");
const audit = await load("baseline-audit.json");
if (tasks.length !== 12 || new Set(tasks.map(t=>t.id)).size !== tasks.length ||
    Object.keys(rules).length !== tasks.length ||
    tasks.some(t=>!Object.hasOwn(rules,t.id))) throw new Error("Task/rule count mismatch");
const server = await createServer({cacheDir:".vite-cache",server:{host:"127.0.0.1"},logLevel:"error"});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath:process.env.SPECIFYUI_CHROME,headless:true
});

async function observe(fixture, rule, out, params={}, witness) {
  const ids = Object.keys(audit[fixture.id].sectionRects);
  const page = await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:"reduce"});
  const errors = [], external = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route => {
    const target=route.request().url();
    if(target.startsWith(url)||target.startsWith("data:")||target.startsWith("blob:")) return route.continue();
    external.push(new URL(target).hostname);
    return route.abort();
  });
  try {
    await page.goto(`${url}?${new URLSearchParams({fixture:fixture.id,...params})}`);
    if (witness) {
      await page.locator("#root > :visible").first().waitFor();
      if (witness.apply) await page.evaluate(witness.apply);
      if (witness.css) await page.addStyleTag({content:witness.css});
    }
    const baseline = out.endsWith("scoring-baseline.png") ? null : `fixtures/${fixture.id}/scoring-baseline.png`;
    const measurement = await measure(page,fixture,rule,ids,out,baseline);
    return {measurement,viable:!errors.length&&!external.length,errors,external};
  } catch (error) {
    return {viable:false,issue:error.message,errors,external};
  } finally { await page.close(); }
}

async function baselineFor(fixture) {
  const matches = tasks.filter(t=>t.page===fixture.id);
  const fixed = [...new Set(matches.flatMap(t=>rules[t.id].fixed))];
  const folder = `fixtures/${fixture.id}`;
  const result = await observe(fixture,{fixed},`${folder}/scoring-baseline.png`);
  if(!result.viable||!result.measurement.interaction) throw new Error(`Scoring baseline failed for ${fixture.id}: ${JSON.stringify(result).slice(0,250)}`);
  await save(`${folder}/scoring-baseline.json`,result.measurement);
  return result.measurement;
}

async function validate() {
  await mkdir("validation",{recursive:true});
  const noOps = {};
  for (const fixture of fixtures) {
    if (!audit[fixture.id]?.ready) throw new Error(`Baseline audit did not pass for ${fixture.id}`);
    const baseline = await baselineFor(fixture);
    for (const task of tasks.filter(t=>t.page===fixture.id)) {
      const config = rules[task.id];
      const args = config.checks.flatMap(([, ...entry])=>entry.flat(Infinity))
        .filter(v=>typeof v==="string"&&!["left","right","top","inset"].includes(v));
      const missing = [...new Set([...args,...config.fixed,...config.unchanged,...config.edited])].filter(id=>!baseline.nodes[id]);
      if(missing.length) throw new Error(`${task.id}: anchor missing ${missing}`);
      const transferIssues = transferBindingIssues(baseline, config);
      if (transferIssues.length) throw new Error(`${task.id}: ${transferIssues.join(", ")}`);
      const checks = config.checks.map(rule => ({rule,pass:Boolean(targetCheck(rule,baseline,baseline))}));
      if(checks.every(c=>c.pass)) throw new Error(`${task.id}: baseline already fulfils every target`);
      noOps[task.id] = {bindings:"verified", baselineTargetAttained:false,checks};
    }
  }
  await save("validation/bindings.json",noOps);
  const examples = [
    ["F45-G1", {
      apply:()=>{
        const left = document.querySelector('[data-spec="todos-create"]');
        const right = document.querySelector('[data-spec="todos-list"]');
        const div = document.createElement("div");
        div.id = "scorer-witness";
        left.before(div);
        div.append(left,right);
      },
      css:'#scorer-witness{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:24px;align-items:start} #scorer-witness>ul{margin:0;box-sizing:border-box}'
    }],
    ["F45-G2", {
      apply:()=>{
        const form = document.querySelector('[data-spec="todos-form"]');
        const button = document.querySelector('[data-spec="todos-submit"]');
        const list = document.querySelector('[data-spec="todos-list"]');
        const lane = document.createElement("div");
        form.id = "scorer-witness-form";
        button.setAttribute("form",form.id);
        list.before(lane);
        lane.append(button);
      }
    }],
    ["F46-R1", {
      apply:()=>{
        const button = document.querySelector('[data-spec="shop-checkout"]');
        const total = document.querySelector('[data-spec="shop-total"]');
        const stack = document.createElement("div");
        stack.id = "scorer-witness";
        total.before(stack);
        stack.append(button,total);
      },
      css:'#scorer-witness{display:grid;justify-items:start;row-gap:12px} #scorer-witness>*{margin-block:0}'
    }],
  ];
  const witnessReport = {};
  const expectations = {"no-op":[false,false,false], "target-only":[true,false,true], "target-with-drift":[true,true,false]};
  for (const [id, positive] of examples) {
    const {page, ...task} = tasks.find(task=>task.id===id);
    const fixture = fixtures.find(f=>f.id===page), config=rules[task.id];
    const baseline = await load(`fixtures/${page}/scoring-baseline.json`);
    const ids = Object.keys(audit[page].sectionRects);
    const drift = `[data-spec="${config.fixed[0] ?? config.unchanged[0]}"]{box-shadow:inset 0 0 0 4px red!important}`;
    witnessReport[id] = {};
    for (const [name,witness] of [["no-op",null],["target-only",positive],
      ["target-with-drift",{...positive,css:(positive.css ?? "") + drift}]]) {
      const result = await observe(fixture,config,`validation/${id}-${name}.png`,{},witness);
      if (!result.viable) throw new Error(`${id} validation render failed: ${name}`);
      const score = grade(result.measurement,baseline,config,ids,fixture);
      witnessReport[id][name] = score;
      const actual = [score.targetAttained,score.unintendedChange,score.fullSuccess];
      if (JSON.stringify(actual) !== JSON.stringify(expectations[name])) {
        throw new Error(`${id} ${name} witness: ${JSON.stringify(score)}`);
      }
    }
  }
  await save("validation/scoring-witness.json",witnessReport);
  await save("validation/verified.json",{tasks:tasks.length,witnesses:examples.map(([id])=>id)});
  console.log(`${tasks.length} target bindings and ${examples.length * 3} scorer witnesses verified.`);
}

async function evaluate() {
  if(!existsSync("validation/verified.json")) throw new Error("Validate scorer before formal evaluation");
  const choice = process.argv.slice(2);
  if (choice.some(id => !tasks.some(task => [task.id, task.page].includes(id)))) {
    throw new Error("Unknown task or page ID");
  }
  for(const task of tasks.filter(t=>!choice.length||choice.includes(t.id)||choice.includes(t.page))) {
    const fixture=fixtures.find(f=>f.id===task.page);
    const baseline=await load(`fixtures/${fixture.id}/scoring-baseline.json`);
    const config=rules[task.id], ids=Object.keys(audit[fixture.id].sectionRects);
    for (const arm of ["spec", "prompt"]) {
      const dir = `typed_edit/runs/${task.id}/${arm}`;
      if (!existsSync(`${dir}/attempt.json`) || existsSync(`${dir}/score.json`)) continue;
      const attempt = await load(`${dir}/attempt.json`);
      if (!attempt.generated) {
        await save(`${dir}/score.json`, {
          rendered: false, targetAttained: false, unintendedChange: null, fullSuccess: false,
          issue: attempt.error,
        });
        continue;
      }
      const result = await observe(fixture, config, `${dir}/render.png`, {task:task.id, arm, typed:"1"});
      if (result.measurement) await save(`${dir}/observed.json`, result.measurement);
      const score = result.viable
        ? grade(result.measurement, baseline, config, ids, fixture)
        : {rendered: false, targetAttained: false, unintendedChange: null, fullSuccess: false,
           issue: result.issue, errors: result.errors, external: result.external};
      await save(`${dir}/score.json`, score);
      console.log(task.id,arm,JSON.stringify({rendered:score.rendered,target:score.targetAttained,drift:score.unintendedChange,full:score.fullSuccess}));
    }
  }
}

try { if(process.argv[2]==="--validate") await validate(); else await evaluate(); }
finally {await browser.close();await server.close();}
