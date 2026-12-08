import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { parseSource } from "../delivery_edit/jsx-transfer/compile.mjs";

const ids=JSON.parse(readFileSync(new URL("./cases.json",import.meta.url),"utf8")).map(fixture=>fixture.id);
const entries=ids.map(id=>`fixtures/${id}/App.jsx`);
const dependencies=new Set(["react","react-dom","react-dom/client","react/jsx-runtime",
  "react/jsx-dev-runtime","react-is","hoist-non-react-statics","use-sync-external-store/shim",
  "use-sync-external-store/shim/with-selector","@emotion/react","@emotion/styled"]);
for (const entry of entries) {
  const code=readFileSync(new URL(entry,import.meta.url),"utf8");
  const imports=parseSource(code).program.body.filter(node=>node.type==="ImportDeclaration");
  imports.forEach(node=>dependencies.add(node.source.value));
}
export default defineConfig({
  resolve:{dedupe:["react","react-dom","@emotion/react","@emotion/styled"]},
  optimizeDeps:{entries,include:[...dependencies],noDiscovery:true},
});
