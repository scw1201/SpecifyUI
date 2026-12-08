import { locate, parseSource, walkSource } from "../delivery_edit/jsx-transfer/compile.mjs";

const jsx = new Set(["JSXElement","JSXFragment"]);
const identifier = node => node?.type==="JSXIdentifier" ? node.name : null;
const attributes = node => node.openingElement.attributes.filter(attr=>attr.type==="JSXAttribute");
const attribute = (node,name) => attributes(node).find(attr=>identifier(attr.name)===name);
const nameOf = node => identifier(node.openingElement.name);
const inert = node => node.type==="JSXText" && !node.value.trim() ||
  node.type==="JSXExpressionContainer" && node.expression.type==="JSXEmptyExpression";

function componentAnchors(tree) {
  const components = new Map();
  for (const definition of tree.program.body) {
    if (definition.type!=="FunctionDeclaration" || !definition.id) continue;
    const returns = definition.body.body.filter(statement=>statement.type==="ReturnStatement");
    if (returns.length!==1 || returns[0].argument?.type!=="JSXElement") continue;
    const root = returns[0].argument;
    if (!/^[a-z][a-z0-9]*$/.test(nameOf(root) ?? "")) continue;
    const value = attribute(root,"data-spec")?.value;
    if (value?.type==="StringLiteral") {
      components.set(definition.id.name,{literal:value.value});
    } else if (value?.type==="JSXExpressionContainer" && value.expression.type==="Identifier") {
      const prop = value.expression.name;
      const first = definition.params[0];
      if (first?.type==="ObjectPattern" && first.properties.some(field=>
        field.type==="ObjectProperty" && !field.computed && field.key.type==="Identifier" &&
        field.key.name===prop && field.value.type==="Identifier" && field.value.name===prop)) {
        components.set(definition.id.name,{prop});
      }
    }
  }
  const result = new Map();
  walkSource(tree,(node,path)=>{
    if (node.type!=="JSXElement") return;
    const binding = components.get(nameOf(node));
    if (!binding || node.openingElement.attributes.some(attr=>attr.type==="JSXSpreadAttribute")) return;
    const value = binding.prop ? attribute(node,binding.prop)?.value : null;
    const anchor = binding.literal ?? (value?.type==="StringLiteral" ? value.value : null);
    if (!anchor) return;
    const entries = result.get(anchor) ?? [];
    entries.push({node,path});
    result.set(anchor,entries);
  });
  return result;
}

export function compileSiblingOrder(source, operation) {
  const tree = parseSource(source);
  const direct = locate(tree), invocations = componentAnchors(tree);
  const owner = operation.owner;
  const options = operation.members.map(id=>[...(direct.get(id)??[]),...(invocations.get(id)??[])].filter(entry=>{
    const parent = entry.path.at(-1);
    return jsx.has(parent?.type) && parent.children.includes(entry.node) &&
      (!owner || (direct.get(owner)??[]).some(anchor=>entry.path.includes(anchor.node)));
  }));
  const parents = [...new Set(options[0].map(entry=>entry.path.at(-1)))].filter(parent=>
    options.every(entries=>entries.filter(entry=>entry.path.at(-1)===parent).length===1)
  );
  if (parents.length!==1) throw new Error("Could not bind unique JSX siblings in one owner");
  const [parent] = parents;
  const requested = options.map(entries=>entries.find(entry=>entry.path.at(-1)===parent).node);
  const original = [...requested].sort((a,b)=>a.start-b.start);
  const segments = requested.map(node=>source.slice(node.start,node.end));
  const changes = original.map((node,index)=>({start:node.start,end:node.end,text:segments[index]}));
  if (operation.gapPx!==null) {
    const meaningful = parent.children.filter(child=>!inert(child));
    const first = meaningful.indexOf(original[0]);
    if (original.some((node,index)=>meaningful[first+index]!==node)) {
      throw new Error("A gap wrapper would cross unrelated content");
    }
    const canMarkParent = parent.type==="JSXElement" && /^[a-z][a-z0-9]*$/.test(nameOf(parent)??"") &&
      meaningful.length===original.length && !attribute(parent,"data-spec-layout");
    if (canMarkParent) {
      const point = parent.openingElement.end-1;
      changes.push({start:point,end:point,text:' data-spec-layout="stack-1"'});
    } else {
      const unsafe = new Set(["ul","ol","table","tbody","tr","select"]);
      if (parent.type==="JSXElement" && (!/^[a-z][a-z0-9]*$/.test(nameOf(parent)??"") || unsafe.has(nameOf(parent)))) {
        throw new Error("Cannot place a layout wrapper in this JSX parent");
      }
      changes[0].text = `<div data-spec-layout="stack-1">${segments.join("\n")}</div>`;
      for (const change of changes.slice(1)) change.text = "";
    }
  }
  let edited = source;
  for (const {start,end,text} of changes.sort((a,b)=>b.start-a.start)) {
    edited = edited.slice(0,start)+text+edited.slice(end);
  }
  parseSource(edited);
  return edited;
}
