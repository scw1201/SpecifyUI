import { checkInteraction } from "./interactions.mjs";
import { readFile } from "node:fs/promises";

export const locate = id => `[data-spec="${id}"]`;

export async function measure(page, fixture, config, ids, output, baselinePath) {
  await page.locator("#root > :visible").first().waitFor({ timeout: 7000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(220);
  const requested = Object.fromEntries(ids.map(id => [id, locate(id)]));
  const observed = await page.evaluate(({ requested, charts, tables }) => {
    const normalize = text => text.replace(/\s+/g, " ").trim();
    const rect = node => {
      const r = node.getBoundingClientRect();
      return { x:r.x, y:r.y, width:r.width, height:r.height, right:r.right, bottom:r.bottom };
    };
    const geometry = new Map();
    const serials = new Map();
    const styles = "display color backgroundColor fontSize fontWeight lineHeight borderRadius borderTopStyle borderTopWidth borderTopColor boxShadow textAlign opacity visibility".split(" ");
    const idFor = el => {
      if (!serials.has(el)) serials.set(el, serials.size + 1);
      const key = serials.get(el);
      if (!geometry.has(key)) {
        const s = getComputedStyle(el);
        geometry.set(key, { ...rect(el), pl:parseFloat(s.paddingLeft)+parseFloat(s.borderLeftWidth), pr:parseFloat(s.paddingRight)+parseFloat(s.borderRightWidth) });
      }
      return key;
    };
    const signatures = {};
    const nodes = {};
    for (const [key, sel] of Object.entries(requested)) {
      const matches = Array.from(document.querySelectorAll(sel));
      const node = matches[0];
      if (!node) { nodes[key] = null; continue; }
      const ancestors = [];
      for (let n = node; n && n.id !== "root"; n = n.parentElement) ancestors.push(idFor(n));
      const s = getComputedStyle(node);
      nodes[key] = { ...rect(node), ancestors, num:matches.length, position:s.position, pl:parseFloat(s.paddingLeft)+parseFloat(s.borderLeftWidth), pr:parseFloat(s.paddingRight)+parseFloat(s.borderRightWidth) };
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (text.parentElement.closest("style,script,svg")) continue;
        const value = normalize(text.textContent);
        if (value) texts.push(value);
      }
      const controls = [node, ...node.querySelectorAll("input,select,textarea,button,[role=tab],[role=switch]")]
        .filter(n => n.matches("input,select,textarea,button,[role=tab],[role=switch]"))
        .map(n => [n.tagName, n.type ?? "", n.getAttribute("role"), n.value ?? "", Boolean(n.checked), Boolean(n.disabled),
          n.getAttribute("aria-selected"), n.getAttribute("aria-checked"), n.getAttribute("aria-expanded"),
          n.getAttribute("aria-label"), normalize(n.textContent)]);
      signatures[key] = {
        texts, controls, style:styles.map(k => s[k]),
        internals: [...node.querySelectorAll("[data-spec]")].filter(el => el.getBoundingClientRect().width > 0).map(el => {
          const p = rect(el);
          return [el.dataset.spec, p.x-nodes[key].x, p.y-nodes[key].y, p.width, p.height];
        }),
      };
      if (charts.includes(key)) {
        const svgs = [node, ...node.querySelectorAll("svg")].filter(el => el.matches("svg") && rect(el).width > 30 && rect(el).height > 20);
        signatures[key].chart = svgs.map(svg => [
          svg.getAttribute("viewBox"), normalize(svg.textContent),
          [...svg.querySelectorAll("path,polyline,circle,rect,line,polygon")].map(el => [
            el.tagName, ...["d","points","x","y","x1","y1","x2","y2","cx","cy","r","width","height","fill","stroke","stroke-dasharray"].map(a=>el.getAttribute(a)),
          ]),
        ]);
      }
      if (tables.includes(key)) signatures[key].table = [...node.querySelectorAll("tr")].map(tr => [...tr.querySelectorAll("th,td")].map(cell => normalize(cell.innerText)));
    }
    return {
      nodes, signatures, geometry:Object.fromEntries(geometry),
      domOrder:Object.entries(nodes).filter(([,n])=>n).map(([key])=>key).sort((a,b)=>
        document.querySelector(requested[a]).compareDocumentPosition(document.querySelector(requested[b])) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1),
      horizontalOverflow:document.documentElement.scrollWidth > innerWidth + 1,
    };
  }, {requested,charts:fixture.charts,tables:fixture.tables});

  const screenshot = await page.screenshot({ path: output, fullPage: true, animations: "disabled" });
  const regions = Object.fromEntries(config.fixed.map(id => [id, observed.nodes[id]]));
  const reference = baselinePath ? (await readFile(baselinePath)).toString("base64") : null;
  observed.fixedPixels = await page.evaluate(async ({png, reference, regions}) => {
    const loadCanvas = async (bytes) => {
      const img = new Image();
      img.src = `data:image/png;base64,${bytes}`;
      await img.decode();
      const canvas = document.createElement("canvas"); canvas.width = img.width; canvas.height = img.height;
      const context = canvas.getContext("2d");
      context.drawImage(img, 0, 0);
      return context;
    };
    const context = await loadCanvas(png);
    const original = reference ? await loadCanvas(reference) : null;
    return Object.fromEntries(await Promise.all(Object.entries(regions).map(async ([key, v]) => {
      if (!v || v.width < 1 || v.height < 1) return [key,null];
      const x = Math.floor(v.x), y = Math.floor(v.y), w = Math.ceil(v.right)-x, h = Math.ceil(v.bottom)-y;
      const bytes = context.getImageData(x,y,w,h).data;
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      const before = original?.getImageData(x,y,w,h).data;
      let changed = 0;
      if (before) {
        for(let i=0;i<bytes.length;i+=4) {
        if ([0,1,2].some(k=>Math.abs(bytes[i+k]-before[i+k])>3)) changed++;
        }
      }
      return [key, [x,y,w,h,Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2,"0")).join(""),changed]];
    })));
  }, {png:screenshot.toString("base64"), reference, regions});
  observed.interaction = await checkInteraction(page, fixture).catch(() => false);
  return observed;
}

const eps = 1;
const near = (a,b,t=eps) => Math.abs(a-b) <= t;
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const top = r => r.y;
const left = r => r.x;
const center = r => r.y + r.height/2;

export function targetCheck(entry, observed, baseline) {
  const [kind,...a] = entry;
  const get = id => observed.nodes[id];
  const ok = node => node && node.num === 1 && node.width > 0 && node.height > 0;
  const all = ids => ids.map(get);
  const contiguous = (rects, start, end) => rects.slice(1).every((node,i)=>start(node) >= end(rects[i])-eps);
  const row = rects => contiguous(rects,left,r=>r.right) &&
    (rects.every(r=>near(top(r),top(rects[0]))) || rects.every(r=>near(center(r),center(rects[0]),2)));
  const column = rects => contiguous(rects,top,r=>r.bottom);
  const lca = rects => rects[0].ancestors.find(key=>rects.every(r=>r.ancestors.includes(key)));
  const read = ids => all(ids).every(ok);
  const byPair = (ids,fn) => read(ids) && fn(...all(ids));
  switch (kind) {
    case "group": return read(a[0]) && Boolean(lca(all(a[0]))) && a[1].every(id=>!get(id)?.ancestors.includes(lca(all(a[0]))));
    case "row": return read(a[0]) && row(all(a[0]));
    case "column": return read(a[0]) && column(all(a[0]));
    case "order": return read(a[0]) && contiguous(all(a[0]),left,r=>r.right);
    case "domOrder": return read(a[0]) && a[0].every((id,i,ids)=>!i || observed.domOrder.indexOf(id) > observed.domOrder.indexOf(ids[i-1]));
    case "inside": return read([a[0], ...a[1]]) && a[1].every(id=>get(id).ancestors.slice(1).includes(get(a[0]).ancestors[0]));
    case "equalWidth": return read(a[0]) && all(a[0]).every(r=>near(r.width,get(a[0][0]).width));
    case "gapX": return byPair(a.slice(0,2),(x,y)=>near(y.x-x.right,a[2]));
    case "gapY": return byPair(a.slice(0,2),(x,y)=>near(y.y-x.bottom,a[2]));
    case "left": return byPair(a,(x,y)=>x.right<=y.x+eps);
    case "above": return byPair(a,(x,y)=>x.bottom<=y.y+eps);
    case "align": return byPair(a.slice(0,2),(x,y)=>near(x.y,y.y));
    case "alignLeft": return byPair(a,(x,y)=>near(x.x,y.x));
    case "width": return ok(get(a[0])) && near(get(a[0]).width,a[1]);
    case "edge": return byPair(a.slice(0,2),(x,y)=>a[2]==="right" ? near(x.right,y.right-y.pr) : near(x.x,y.x+y.pl));
    case "span": return byPair(a,(outer,x,y)=>near(outer.x,x.x)&&near(outer.right,y.right));
    case "split": return byPair(a.slice(0,2),(x,y)=>near(x.y,y.y) && near(y.x-x.right,a[3])
      && near(x.width,(y.right-x.x-a[3])*a[2]) && near(y.width,(y.right-x.x-a[3])*(1-a[2])));
    case "belowAll": return read([...a[0],...a[1]]) && Math.min(...all(a[1]).map(top))>=Math.max(...all(a[0]).map(r=>r.bottom))-eps;
    case "rowsGap": return read([...a[0],...a[1]]) && near(Math.min(...all(a[1]).map(top))-Math.max(...all(a[0]).map(r=>r.bottom)),a[2]);
    case "grid": return read(a[0]) && (()=>{ const [x,y,z,w]=all(a[0]); return row([x,y])&&row([z,w])&&column([x,z])&&column([y,w])&&near(x.x,z.x)&&near(y.x,w.x); })();
    case "sameGrid": return read(a[0]) && a[0].every((x,i)=>a[0].slice(i+1).every(y=>
      near(get(x).y,get(y).y) === near(baseline.nodes[x].y,baseline.nodes[y].y) &&
      near(get(x).x,get(y).x) === near(baseline.nodes[x].x,baseline.nodes[y].x)));
    case "fillGroup": return read(a[0]) && (()=>{const group=observed.geometry[lca(all(a[0]))];return group&&all(a[0]).every(r=>near(r.x,group.x+group.pl)&&near(r.right,group.right-group.pr));})();
    default: throw new Error(`Unknown target check ${kind}`);
  }
}

function stableGeometry(a,b) {
  const previous = new Map(a.internals.map(args=>[args[0],args.slice(1)]));
  return previous.size === b.internals.length && b.internals.every(([id,...values]) =>
    values.every((value,i)=>near(value,previous.get(id)?.[i])));
}

export function grade(observed, baseline, config, ids, fixture, viable = true) {
  const checks = config.checks.map(rule => ({ rule, pass:Boolean(targetCheck(rule,observed,baseline)) }));
  const regressions = [];
  if (observed.horizontalOverflow && !baseline.horizontalOverflow) regressions.push("new horizontal overflow");
  if (baseline.interaction && !observed.interaction) regressions.push(`interaction:${fixture.probe}`);
  for (const id of ids) {
    const a = baseline.signatures[id], b = observed.signatures[id];
    if (!a || !b || observed.nodes[id].num !== 1) { regressions.push(`missing or duplicate:${id}`); continue; }
    const flexible = config.edited.includes(id);
    const texts = flexible ? same([...a.texts].sort(),[...b.texts].sort()) : same(a.texts,b.texts);
    const controls = flexible ? same(a.controls.map(JSON.stringify).sort(),b.controls.map(JSON.stringify).sort()) : same(a.controls,b.controls);
    if (!texts) regressions.push(`text:${id}`);
    if (!controls) regressions.push(`control state:${id}`);
    if (!flexible && !same(a.style,b.style)) regressions.push(`style:${id}`);
    if (a.table && !same(a.table,b.table)) regressions.push(`table contents:${id}`);
    if (a.chart && !same(a.chart,b.chart)) regressions.push(`chart marks/data:${id}`);
    if (config.unchanged.includes(id) && (!near(observed.nodes[id].width,baseline.nodes[id].width)
      || !near(observed.nodes[id].height,baseline.nodes[id].height) || !stableGeometry(a,b))) {
      regressions.push(`internal layout:${id}`);
    }
  }
  for (const id of config.fixed) {
    const result=observed.fixedPixels[id], original=baseline.fixedPixels[id];
    if (!result || !original || !same(result.slice(0,4),original.slice(0,4)) || result[5] > 0) {
      regressions.push(`fixed-region pixels/position:${id}`);
    }
  }
  const targetAttained = viable && checks.every(item=>item.pass);
  return {rendered:viable,targetAttained,unintendedChange:viable ? regressions.length > 0 : null,
    fullSuccess:targetAttained && regressions.length === 0,checks,regressions};
}
