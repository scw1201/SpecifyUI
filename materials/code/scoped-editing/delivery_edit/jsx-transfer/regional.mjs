import { locate, parseSource } from "./compile.mjs";
import { staticList } from "./regional-list.mjs";

const literal = /^[a-z0-9_-]+$/i;
const jsxParent = new Set(["JSXElement","JSXFragment"]);
const inert=node=>node.type==="JSXText" && !node.value.trim() ||
  node.type==="JSXExpressionContainer" && node.expression.type==="JSXEmptyExpression";

export function compileRegion(source,intent,baselineDisplay={}) {
  const {owner,layout,members,gap,equal,cols,after}=intent;
  if (!["column","row","grid"].includes(layout) || !Array.isArray(members) ||
      members.length<2 || new Set(members).size!==members.length ||
      ![owner,...members].every(id=>typeof id==="string" && literal.test(id)) ||
      !(after===null || typeof after==="string" && literal.test(after)) ||
      !(gap===null || Number.isInteger(gap) && gap>=0 && gap<=256) ||
      typeof equal!=="boolean" ||
      (layout==="grid" && (!Number.isInteger(cols) || cols<2 || cols>members.length))) {
    throw new Error("Invalid regional layout contract");
  }
  const tree=parseSource(source);
  const anchors=locate(tree);
  const named=id=>{
    const matches=anchors.get(id);
    if (matches?.length!==1) throw new Error("Missing unique literal anchor "+id);
    return matches[0];
  };
  const section=named(owner).node;
  const gapRule=gap===null?"":`gap:${gap}px;`;
  const even=layout==="grid" || layout==="row" && equal;
  let display;
  if (even) {
    display=`display:grid;grid-template-columns:repeat(${layout==="grid"?cols:members.length},minmax(0,1fr));align-items:start;`;
  } else if (layout==="column") {
    display="display:grid;grid-template-columns:minmax(0,1fr);";
  } else {
    display="display:flex;align-items:flex-start;";
  }
  const slot=`[data-spec-regional-layout="${owner}"]`;
  const memberProps=(layout==="column"?"margin-block:0!important;":"margin-inline:0!important;")+
    (layout==="grid"?"margin-block:0!important;":"")+(even?"inline-size:100%!important;box-sizing:border-box;":"");
  const memberSelector=members.map(id=>`${slot} [data-spec="${id}"]`).join(",");
  const layoutRules=(display+gapRule).replaceAll(";","!important;");
  const css=`${slot}{${layoutRules}}${slot}>[data-spec-regional-item]{display:flow-root;min-inline-size:0}`+
    `${memberSelector}{${memberProps}}`;
  const style=`<style>{${JSON.stringify(css)}}</style>`;
  const wrapper=(content, key=null)=>{
    const keyed=key===null ? "" : ` key={${JSON.stringify(key)}}`;
    return `<div${keyed} data-spec-regional-layout="${owner}">${style}${content}</div>`;
  };
  const coversOwner=units=>section.openingElement.name.type==="JSXIdentifier" &&
    /^[a-z][a-z0-9]*$/.test(section.openingElement.name.name) &&
    section.children.every(child=>units.includes(child)||inert(child));
  function markOwner(result) {
    const point=section.openingElement.end-1;
    return result.slice(0,point)+` data-spec-regional-layout="${owner}"`+result.slice(point);
  }
  const inline=members.filter(id=>/^inline(?:$|-)/.test(baselineDisplay[id]??""));
  function validatePrerequisite(first) {
    if (after) {
      const preceding=named(after);
      if (!preceding.path.includes(section) || preceding.node.end>first.start) {
        throw new Error("The prerequisite is not an earlier node under the regional owner");
      }
    }
  }
  if (members.every(id=>!anchors.has(id))) {
    const {unit,name,param,body,first,whole}=staticList(tree,section,members);
    validatePrerequisite(unit);
    const ids=JSON.stringify(members), fragment=source.slice(body.start,body.end);
    const nontargetWrapper=`<div data-spec-regional-item="inline" key={${param}.id}>${fragment}</div>`;
    const rendered=inline.length===0 ? fragment :
      `${JSON.stringify(inline)}.includes(${param}.id) ? ${nontargetWrapper} : ${fragment}`;
    const group=`${ids}.map(id => ${name}.find(entry => entry.id === id)).map((${param}) => ${rendered})`;
    let useOwner=false;
    if (whole) useOwner=coversOwner([unit]);
    const next=whole ? (useOwner ? `${style}{${group}}` : wrapper(`{${group}}`)) :
      `{${name}.map((${param}) => ${param}.id === ${JSON.stringify(first)} ? ${wrapper(`{${group}}`,"spec-region-"+owner)} : ${ids}.includes(${param}.id) ? null : ${fragment})}`;
    const replaced=source.slice(0,unit.start)+next+source.slice(unit.end);
    const result=useOwner?markOwner(replaced):replaced;
    parseSource(result);
    return result;
  }
  const declared=members.map(id=>{
    const matches=anchors.get(id) ?? [];
    if (matches.length===1) return {node:matches[0].node,path:matches[0].path};
    const branch=matches[0]?.path.at(-1);
    const slot=matches[0]?.path.at(-2);
    if (matches.length===2 && branch?.type==="ConditionalExpression" &&
        slot?.type==="JSXExpressionContainer" && matches[1].path.at(-1)===branch &&
        [branch.alternate,branch.consequent].every(node=>matches.some(entry=>entry.node===node))) {
      return {node:slot,path:matches[0].path.slice(0,-2)};
    }
    throw new Error("Missing unique regional anchor or conditional slot "+id);
  });
  const parent=declared[0].path.at(-1);
  if (!jsxParent.has(parent?.type) || declared.some(record=>
    record.path.at(-1)!==parent || !record.path.includes(section) || !parent.children.includes(record.node)
  )) throw new Error("Regional layout needs static siblings under the same owner");
  const ordered=[...declared].sort((a,b)=>a.node.start-b.node.start);
  const first=ordered[0].node;
  validatePrerequisite(first);
  const sourceFragments=declared.map(record=>source.slice(record.node.start,record.node.end));
  const content=sourceFragments.map((fragment,i)=>inline.includes(members[i])
    ? `<div data-spec-regional-item="inline">${fragment}</div>` : fragment).join("\n");
  const useOwner=parent===section && coversOwner(declared.map(record=>record.node));
  const next=useOwner?style+content:wrapper(content);
  let result=source;
  for (const {node} of [...ordered].reverse()) {
    result=result.slice(0,node.start)+(node===first?next:"")+result.slice(node.end);
  }
  if (useOwner) result=markOwner(result);
  const output=locate(parseSource(result));
  members.forEach((id,index)=>{
    const entries=output.get(id) ?? [];
    if (entries.length!==(anchors.get(id)??[]).length ||
        !entries.every(e=>sourceFragments[index].includes(result.slice(e.node.start,e.node.end)))) {
      throw new Error("Changed selected JSX: "+id);
    }
  });
  return result;
}
