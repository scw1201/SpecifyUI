import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { checkInteraction } from "./interactions.mjs";

const load=async path=>JSON.parse(await readFile(path,"utf8"));
const save=(path,data)=>writeFile(path,JSON.stringify(data,null,2)+"\n");
const tasks=await load("tasks.json"), cases=await load("cases.json");
const [mode,selection]=process.argv.slice(2);
const output="results";
const server=await createServer({
  cacheDir:mode==="--candidate"?`.vite-cache/check-${selection}`:".vite-cache/audit",
  server:{host:"127.0.0.1"},logLevel:"error",
});
await server.listen();
const url=server.resolvedUrls.local[0];
const browser=await chromium.launch({executablePath:process.env.SPECIFYUI_CHROME,headless:true});
const named=id=>`[data-spec="${id}"]`;
const css=edits=>edits.map(({anchor,values})=>`${named(anchor)}{${Object.entries(values).map(([property,value])=>`${property}:${value}!important`).join(";")}}`).join("\n");
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const props=["background-color","color","border-radius"];
const flags=edits=>edits.flatMap(({anchor,values})=>Object.entries(values).map(([property,expected])=>({anchor,property,expected})));
const form=hex=>hex.startsWith("#") ? `rgb(${[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)).join(", ")})` : hex;

async function capture(fixture,ids,{task,arm,witness,imagePath,reference,mask=[],decoys=[]}={}) {
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1,reducedMotion:"reduce",colorScheme:"light"});
  const faults=[];
  page.on("pageerror",error=>faults.push(error.message));
  await page.route("**/*",route=>{
    const address=route.request().url();
    if (address.startsWith(url)||address.startsWith("data:")||address.startsWith("blob:")) return route.continue();
    faults.push("unexpected external request");
    return route.abort();
  });
  try {
    const query={fixture:fixture.id,...(task?{task,arm,typed:"1"}:{})};
    await page.goto(`${url}?${new URLSearchParams(query)}`);
    await page.locator("#root > :visible").first().waitFor({timeout:10000});
    if (witness) await page.addStyleTag({content:witness});
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(220);
    const snapshot=await page.evaluate(({ids,props})=>{
      const nodes=Object.fromEntries(ids.map(id=>{
        const found=[...document.querySelectorAll("[data-spec]")].filter(node=>node.dataset.spec===id);
        if (found.length!==1) return [id,{count:found.length}];
        const box=found[0].getBoundingClientRect(), style=getComputedStyle(found[0]);
        return [id,{count:1,box:[box.x+scrollX,box.y+scrollY,box.width,box.height],
          paint:Object.fromEntries(props.map(key=>[key,style.getPropertyValue(key)]))}];
      }));
      const root=document.querySelector("#root");
      const controls=[...root.querySelectorAll("button,input,textarea,select,a,[role=button],[role=tab]")].map(node=>[
        node.tagName,node.type??null,node.value??null,node.checked??null,node.disabled??null,
        node.getAttribute("placeholder"),node.getAttribute("href"),node.getAttribute("aria-label"),
        node.getAttribute("aria-selected"),node.textContent.trim(),
      ]);
      const paintKeys=["color","backgroundColor","borderColor","borderRadius","boxShadow","fontFamily",
        "fontStyle","fontSize","fontWeight","opacity","filter","listStyleType","textDecoration","fill","stroke"];
      const paint=[...root.querySelectorAll("*")].filter(node=>{
        const box=node.getBoundingClientRect();
        return box.width>0&&box.height>0;
      }).map(node=>{
        const style=getComputedStyle(node), ancestors=[];
        for (let current=node; current&&current!==root; current=current.parentElement) {
          if (current.dataset?.spec) ancestors.push(current.dataset.spec);
        }
        return {ancestors,tag:node.tagName,properties:paintKeys.map(key=>style[key]),
          marker:style.display==="list-item"?getComputedStyle(node,"::marker").color:null};
      });
      return {nodes,paint,semantics:{text:root.innerText.replace(/\s+/g," ").trim(),controls}};
    },{ids,props});
    const png=await page.screenshot({path:imagePath,fullPage:true,animations:"disabled"});
    if (reference) snapshot.pixels=await page.evaluate(async ({old,newImage,mask,decoys})=>{
      async function decode(base64) {
        const image=new Image();
        image.src="data:image/png;base64,"+base64;
        await image.decode();
        const surface=document.createElement("canvas"); surface.width=image.width; surface.height=image.height;
        const ctx=surface.getContext("2d",{willReadFrequently:true}); ctx.drawImage(image,0,0);
        return {w:surface.width,h:surface.height,data:ctx.getImageData(0,0,surface.width,surface.height).data};
      }
      const [before,after]=await Promise.all([decode(old),decode(newImage)]);
      if (before.w!==after.w||before.h!==after.h) return {sizeChanged:true,before:[before.w,before.h],after:[after.w,after.h]};
      const contains=([x,y,w,h],column,row)=>column>=Math.floor(x)&&column<Math.ceil(x+w)&&row>=Math.floor(y)&&row<Math.ceil(y+h);
      let inside=0,outside=0,grayEdges=0;
      const protectedRegions=Object.fromEntries(decoys.map(([id])=>[id,0]));
      for (let row=0;row<before.h;row++) for (let column=0;column<before.w;column++) {
        const start=4*(row*before.w+column);
        if (![0,1,2,3].some(c=>Math.abs(before.data[start+c]-after.data[start+c])>3)) continue;
        if (mask.some(box=>contains(box,column,row))) inside++;
        else {
          outside++;
          const old=before.data[start], next=after.data[start];
          if (old>0&&old<255&&next>0&&next<255&&Math.abs(old-next)<=24&&
              [1,2].every(channel=>before.data[start+channel]===old&&after.data[start+channel]===next)&&
              before.data[start+3]===after.data[start+3]) grayEdges++;
        }
        for (const [id,box] of decoys) if (contains(box,column,row)) protectedRegions[id]++;
      }
      return {inside,outside,grayEdges,protectedRegions,sizeChanged:false};
    },{old:(await readFile(reference)).toString("base64"),newImage:png.toString("base64"),mask,decoys});
    snapshot.interaction=await checkInteraction(page,fixture).catch(()=>false);
    return {snapshot,faults};
  } catch(error) {
    return {faults:[...faults,error.message]};
  } finally {
    await page.close();
  }
}

function grade(reference,candidate,targets) {
  const snapshot=candidate.snapshot;
  if (!snapshot||candidate.faults.length) return {rendered:false,targetAttained:false,unintendedChange:null,fullSuccess:false,faults:candidate.faults};
  const targetChecks=flags(targets).map(check=>({
    ...check,actual:snapshot.nodes[check.anchor]?.paint?.[check.property],
    pass:snapshot.nodes[check.anchor]?.paint?.[check.property]===form(check.expected),
  }));
  const changedGeometry=Object.keys(reference.nodes).filter(id=>{
    const a=reference.nodes[id], b=snapshot.nodes[id];
    return a.count!==b.count || !b.box || a.box.some((value,index)=>Math.abs(value-b.box[index])>1);
  });
  const pixels=snapshot.pixels;
  const semanticChange=!same(reference.semantics,snapshot.semantics);
  const targetIds=new Set(targets.map(edit=>edit.anchor));
  const outsidePaint=scene=>scene.paint.filter(item=>!item.ancestors.some(id=>targetIds.has(id)));
  const paintChange=!same(outsidePaint(reference),outsidePaint(snapshot));
  // The stock browser can shade a few unmodified native list-marker edges
  // differently after compositing a color edit elsewhere in the same frame.
  const rasterOnly=pixels.outside>0&&pixels.outside<=32&&pixels.outside===pixels.grayEdges&&!paintChange;
  const unintendedChange=Boolean(changedGeometry.length || pixels.sizeChanged || pixels.outside&&!rasterOnly ||
    semanticChange || paintChange || !snapshot.interaction);
  const targetAttained=targetChecks.every(check=>check.pass);
  return {rendered:true,targetAttained,unintendedChange,fullSuccess:targetAttained&&!unintendedChange,
    changedGeometry,pixels,targetChecks,semanticChange,paintChange,rasterOnly,interaction:snapshot.interaction};
}

async function main(task) {
  const fixture=cases.find(item=>item.id===task.page);
  const ids=await load(`fixtures/${fixture.id}/anchors.json`);
  const referenceDir=`validation/${task.id}`, referenceFile=`${referenceDir}/baseline.png`;
  if (mode==="--validate") {
    await mkdir(referenceDir,{recursive:true});
    const {snapshot,faults}=await capture(fixture,ids,{imagePath:referenceFile});
    if (!snapshot?.interaction || faults.length || ids.some(id=>snapshot.nodes[id].count!==1)) throw new Error(`${task.id} invalid baseline: ${faults}`);
    await save(`${referenceDir}/baseline.json`,snapshot);
    const options={reference:referenceFile,mask:task.target.map(edit=>snapshot.nodes[edit.anchor].box),
      decoys:task.decoys.map(id=>[id,snapshot.nodes[id].box])};
    const witnesses={};
    const spill=`${named(task.decoys[0])}{background-color:#d21bd5!important;color:#26ec88!important}`;
    for (const [kind,witness] of [["no-op",""],["target",css(task.target)],["leak",css(task.target)+spill]]) {
      const output=await capture(fixture,ids,{...options,witness,imagePath:`${referenceDir}/${kind}.png`});
      witnesses[kind]=grade(snapshot,output,task.target);
    }
    await save(`${referenceDir}/witnesses.json`,witnesses);
    if (witnesses["no-op"].targetAttained || witnesses["no-op"].unintendedChange ||
        !witnesses.target.fullSuccess || !(witnesses.target.pixels.inside>0) ||
        !witnesses.leak.targetAttained || !witnesses.leak.unintendedChange ||
        !(witnesses.leak.pixels.protectedRegions[task.decoys[0]]>0)) throw new Error(`${task.id} invalid witnesses: ${JSON.stringify(witnesses)}`);
    console.log(task.id,"verified baseline and three witnesses");
    return;
  }
  const baseline=await load(`${referenceDir}/baseline.json`);
  for (const arm of mode==="--candidate"?["spec"]:["spec","prompt"]) {
    const folder=`typed_edit/runs/${task.id}/${arm}`, path=`${folder}/score.json`;
    if (mode==="--score" && existsSync(path)) continue;
    const edits=mode==="--candidate"?(await load(`${folder}/plan.json`)).edits:task.target;
    const attempt=mode==="--candidate"?{generated:true}:await load(`${folder}/attempt.json`);
    const options={task:task.id,arm,imagePath:`${folder}/${mode==="--candidate"?"guard":"render"}.png`,
      reference:referenceFile,mask:edits.map(edit=>baseline.nodes[edit.anchor].box),
      decoys:mode==="--candidate"?[]:task.decoys.map(id=>[id,baseline.nodes[id].box])};
    const candidate=attempt.generated?await capture(fixture,ids,options):{faults:[attempt.error]};
    const score=grade(baseline,candidate,edits);
    await save(mode==="--candidate"?`${folder}/guard.json`:path,score);
    if (candidate.snapshot&&mode!=="--candidate") await save(`${folder}/observed.json`,candidate.snapshot);
    console.log(task.id,arm,mode,score.fullSuccess,score.targetAttained,score.unintendedChange);
  }
}
try {
  if (!["--validate","--score","--candidate"].includes(mode)) throw new Error("Expected an evaluation mode");
  const selected=tasks.filter(task=>!selection||selection===task.id);
  if (!selected.length) throw new Error("Unknown task");
  if (mode==="--score") await mkdir(output,{recursive:true});
  for (const task of selected) await main(task);
} finally {
  await browser.close();
  await server.close();
}
