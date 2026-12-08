import React from "react";
import { createRoot } from "react-dom/client";

const id = new URLSearchParams(location.search).get("fixture");
if (!/^F\d\d$/.test(id ?? "")) throw new Error("Invalid fixture ID");
const parameters = new URLSearchParams(location.search);
const task = parameters.get("task");
const arm = parameters.get("arm");
const typed = parameters.get("typed") === "1";
if (task && (!new RegExp(`^${id}-[GR][12]$`).test(task) || !["spec","prompt"].includes(arm))) {
  throw new Error("Invalid attempt");
}
const runRoot = "/typed_edit/runs";
const candidate = parameters.get("candidate") === "1";
if (candidate && (!typed || arm !== "spec")) throw new Error("Invalid compiled candidate");
const file = task ? `${runRoot}/${task}/${arm}/${candidate ? "compiled.jsx" : "App.jsx"}` : `/fixtures/${id}/App.jsx`;
const { default: Fixture } = await import(/* @vite-ignore */ file);
const base = document.createElement("link");
base.rel = "stylesheet";
base.href = `/fixtures/${id}/source.css`;
await new Promise((resolve,reject)=>{
  base.addEventListener("load",resolve,{once:true});
  base.addEventListener("error",reject,{once:true});
  document.head.append(base);
});
if (typed && task) {
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = `${runRoot}/${task}/${arm}/columns.css`;
  await new Promise((resolve, reject) => {
    stylesheet.addEventListener("load", resolve, { once: true });
    stylesheet.addEventListener("error", () => reject(new Error("Could not load compiled columns")), { once: true });
    document.head.append(stylesheet);
  });
}
createRoot(document.getElementById("root")).render(<Fixture />);
