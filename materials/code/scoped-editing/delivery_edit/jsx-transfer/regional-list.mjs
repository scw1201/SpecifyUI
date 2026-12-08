import { walkSource } from "./compile.mjs";

export function staticList(tree, region, members) {
  const bindings=new Map(), uses=new Map();
  walkSource(tree,(node,path)=>{
    if (node.type==="Identifier") uses.set(node.name,(uses.get(node.name)??0)+1);
    if (node.type==="VariableDeclarator" && node.id.type==="Identifier") {
      const values=bindings.get(node.id.name)??[];
      values.push(path.at(-1)?.kind==="const"?node.init:null);
      bindings.set(node.id.name,values);
    }
  });
  const matches=[];
  walkSource(region,(unit,path)=>{
    if (unit.type!=="JSXExpressionContainer" || !path.at(-1)?.children?.includes(unit)) return;
    const call=unit.expression, callee=call?.callee, fn=call?.arguments?.[0];
    if (call?.type!=="CallExpression" || callee?.type!=="MemberExpression" ||
        callee.optional || callee.computed || callee.property.name!=="map" ||
        callee.object.type!=="Identifier" || call.arguments.length!==1 ||
        fn?.type!=="ArrowFunctionExpression" || fn.params.length!==1 ||
        fn.params[0].type!=="Identifier" || fn.body.type!=="JSXElement") return;
    const name=callee.object.name, param=fn.params[0].name;
    const values=bindings.get(name) ?? [];
    if (uses.get(name)!==2 || values.length!==1 || values[0]?.type!=="ArrayExpression") return;
    const rows=values[0].elements;
    if (rows.length<members.length || rows.some(item=>item?.type!=="ObjectExpression")) return;
    const fromId = key=>{
      const attr=fn.body.openingElement.attributes.find(a=>a.name?.name===key);
      const value=attr?.value?.expression;
      return value?.type==="MemberExpression" && !value.computed && value.object.name===param &&
        value.property.name==="id";
    };
    if (!fromId("key") || !fromId("data-spec")) return;
    const ids=rows.map(item=>item.properties.find(field=>field.type==="ObjectProperty" &&
      !field.computed && (field.key.name ?? field.key.value)==="id")?.value?.value);
    if (new Set(ids).size!==rows.length || ids.some(id=>typeof id!=="string") ||
        !members.every(id=>ids.includes(id))) return;
    matches.push({unit,name,param,body:fn.body,first:ids.find(id=>members.includes(id)),whole:ids.length===members.length});
  });
  if (matches.length!==1) throw new Error("No unique immutable render list covers these anchors");
  return matches[0];
}
