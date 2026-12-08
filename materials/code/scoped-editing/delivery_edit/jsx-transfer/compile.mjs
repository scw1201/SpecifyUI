import { parse } from "@babel/parser";

export const parseSource = source => parse(source,{sourceType:"module",plugins:["jsx"]});
const staticName = node => node?.type === "JSXIdentifier" ? node.name : null;
const JSX = new Set(["JSXElement","JSXFragment"]);
const sensitive = new Set(["form","label","fieldset","li","ul","ol","table","tbody","tr","select","option"]);

export function walkSource(tree,visitor) {
  function visit(node,path) {
    if (!node || typeof node.type !== "string") return;
    visitor(node,path);
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const child of value) visit(child,[...path,node]);
      } else if (value?.type) {
        visit(value,[...path,node]);
      }
    }
  }
  visit(tree,[]);
}

export function locate(tree) {
  const nodes = new Map();
  walkSource(tree,(node,path)=>{
    if (node.type === "JSXElement") {
      const found = node.openingElement.attributes.filter(attr=>
        attr.type==="JSXAttribute" && staticName(attr.name)==="data-spec" && attr.value?.type==="StringLiteral");
      for (const attr of found) {
        const entries = nodes.get(attr.value.value) ?? [];
        entries.push({node,path});
        nodes.set(attr.value.value,entries);
      }
    }
  });
  return nodes;
}

function walkable(node) {
  if (node.type === "JSXFragment") return true;
  const name = staticName(node.openingElement?.name);
  return node.type==="JSXElement" && /^[a-z][a-z0-9]*$/.test(name ?? "") &&
    !sensitive.has(name) && !node.openingElement.attributes.some(attr=>
      attr.type==="JSXSpreadAttribute" || staticName(attr.name)==="ref");
}

export function compileTransfer(source, intent, layoutContext=null) {
  const { from, before, after, members, gap } = intent;
  if (!Array.isArray(members) || !members.length || new Set(members).size !== members.length ||
      !Number.isInteger(gap) || gap<0 || gap>256 || from!==before || after===before) {
    throw new Error("Expected an ordered transfer through a new wrapper immediately before its source");
  }
  const anchors = locate(parseSource(source));
  function one(id) {
    const matches = anchors.get(id);
    if (matches?.length!==1) throw new Error(`Ambiguous or nonliteral anchor ${id}`);
    return matches[0];
  }
  const origin = one(from);
  const prior = one(after);
  const parent = origin.path.at(-1);
  const common = origin.path.findLastIndex(node=>prior.path.includes(node));
  // A shared component wrapper never changes owner. On the context-aware
  // branch the placement route may include static component wrappers. The
  // transferred subtree still may not cross a provider or dynamic expression.
  const placement = layoutContext ? node=>JSX.has(node.type) : walkable;
  if (!JSX.has(parent?.type) || !parent.children.includes(origin.node) || prior.node.end>origin.node.start ||
      common<0 || !origin.path.slice(common).every(placement) ||
      !prior.path.slice(prior.path.indexOf(origin.path[common])).every(placement)) {
    throw new Error("Placement is not in the same static JSX flow");
  }
  const moved = members.map(id=>{
    const anchor = one(id), index = anchor.path.indexOf(origin.node);
    if (index<0 || !anchor.path.slice(index).every(walkable)) {
      throw new Error(`Cannot transfer ${id} across a provider, expression or form boundary`);
    }
    return anchor.node;
  });
  for (const node of moved) {
    if (moved.some(other=>other!==node && node.start<other.end && other.start<node.end)) {
      throw new Error("Transfer members overlap");
    }
  }
  const fragments = moved.map(node=>source.slice(node.start,node.end));
  const clear = [];
  let backingCSS = "";
  let items = fragments;
  if (layoutContext) {
    const {paintSpace,stack,reserve,backdrops=[],inlineMembers=[]} = layoutContext;
    if (![paintSpace,stack,reserve].every(Number.isFinite) || paintSpace<0 || reserve<0) {
      throw new Error("Invalid transfer layout context");
    }
    clear.push(`paddingBlockStart: ${reserve+paintSpace}`, `paddingBlockEnd: ${paintSpace}`);
    if (stack>0) clear.push('position: "relative"', `zIndex: ${stack}`);
    const rules = backdrops.map(({selector,height})=>{
      if (!/^svg\.[a-zA-Z_][a-zA-Z0-9_-]*$/.test(selector) || !Number.isFinite(height) || height<=0) {
        throw new Error("Invalid captured decorative paint extent");
      }
      return `${selector}{height:${height}px!important}`;
    });
    if (rules.length) backingCSS = `<style>{${JSON.stringify(rules.join("\n"))}}</style>`;
    // A direct flex child is blockified by CSS. Keep previously inline
    // actions one level inside the lane so their formatting context survives.
    items = fragments.map((text,index)=>inlineMembers.includes(members[index])
      ? `<div data-spec-transfer-item="inline">${text}</div>` : text);
  }
  const extra = clear.length ? `, ${clear.join(", ")}` : "";
  const wrapper = `<div data-spec-transfer-slot="true" style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: ${gap}${extra} }}>${backingCSS}${items.join("\n")}</div>\n`;
  const changes = moved.map(node=>({start:node.start,end:node.end,content:""}));
  changes.push({start:origin.node.start,end:origin.node.start,content:wrapper});
  let result = source;
  for (const change of changes.sort((a,b)=>b.start-a.start)) {
    result = result.slice(0,change.start)+change.content+result.slice(change.end);
  }
  const resultAnchors = locate(parseSource(result));
  for (let i=0;i<members.length;i++) {
    const items = resultAnchors.get(members[i]);
    if (items?.length!==1 || result.slice(items[0].node.start,items[0].node.end)!==fragments[i]) {
      throw new Error("Moved source subtree changed");
    }
  }
  return result;
}
