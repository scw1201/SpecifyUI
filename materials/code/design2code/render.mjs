import { access, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const localModules = join(root, "..", "node_modules");
const load = createRequire(import.meta.url);
const { build, version: esbuildVersion } = load("esbuild");
const { chromium } = load("playwright");
const chromePath = process.env.SPECIFYUI_CHROME;
const runName = process.argv[2] ?? "release";
if (!/^[A-Za-z0-9_-]+$/.test(runName)) throw new Error("Use a simple run name");
const batch = join(root, "runs", runName);
const plan = JSON.parse(await readFile(join(batch, "plan.json"), "utf8"));
const manifest = JSON.parse(await readFile(join(root, plan.manifest), "utf8"));
const selected = new Set(plan.case_ids);
const cases = manifest.cases.filter(item => selected.has(item.case_id));
if (cases.length !== selected.size) throw new Error("Run plan contains unknown case IDs");
const origin = "http://design2code.local.test";
const allowedImports = new Set(["react", "react/jsx-runtime", "react/jsx-dev-runtime", "antd", "antd/dist/reset.css", "@ant-design/icons"]);
const entry = [
  'import React from "react";',
  'import {createRoot} from "react-dom/client";',
  'import Page from "./Page.jsx";',
  'createRoot(document.getElementById("root")).render(<Page/>);',
].join("\n");

async function buildPage(dir) {
  const source = join(dir, "Page.jsx");
  await access(source);
  const result = await build({
    stdin: { contents: entry, loader: "jsx", resolveDir: dir, sourcefile: "entry.jsx" },
    absWorkingDir: dir,
    bundle: true,
    write: false,
    outfile: join(dir, "bundle.js"),
    nodePaths: [localModules],
    jsx: "automatic",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
    plugins: [{
      name: "static-page-imports",
      setup(builder) {
        builder.onResolve({ filter: /.*/ }, ({ importer, path }) => {
          if (importer === source && !allowedImports.has(path)) {
            return { errors: [{ text: "Import is outside the benchmark's React/Ant Design environment: " + path }] };
          }
        });
      },
    }],
  });
  return new Map(result.outputFiles.map(file => [basename(file.path), file.contents]));
}

function shell(stylesheet) {
  return [
    "<!doctype html><html><head><meta charset='utf-8'>",
    "<meta name='viewport' content='width=device-width, initial-scale=1'>",
    "<meta http-equiv='Content-Security-Policy' content=\"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; form-action 'none';\">",
    "<style>html,body{margin:0;background:#fff} *,*::before,*::after{animation:none!important;transition:none!important}</style>",
    stylesheet ? "<link rel='stylesheet' href='/bundle.css'>" : "",
    "</head><body><div id='root'></div><script defer src='/bundle.js'></script></body></html>",
  ].join("");
}

async function render(browser, caseData, arm) {
  const id = caseData.case_id;
  const dir = join(batch, id, arm);
  const statusFile = join(dir, "render.json");
  let output;
  try {
    output = await buildPage(dir);
  } catch (error) {
    return { case_id: id, arm, compiled: false, rendered: false, issue: String(error.message).slice(0, 500) };
  }
  const errors = [];
  let blockedRequests = 0;
  const context = await browser.newContext({
    viewport: { width: caseData.width, height: 720 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  try {
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || route.request().method() !== "GET") {
        blockedRequests++;
        return route.abort();
      }
      if (url.pathname === "/") return route.fulfill({ body: shell(output.has("bundle.css")), contentType: "text/html" });
      const name = url.pathname.slice(1);
      if (!output.has(name)) return route.abort();
      const contentType = name.endsWith(".js") ? "text/javascript" : "text/css";
      return route.fulfill({ body: Buffer.from(output.get(name)), contentType });
    });
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message.slice(0, 250)));
    await page.goto(origin + "/", { waitUntil: "load", timeout: 10000 });
    await page.locator("#root > *").first().waitFor({ state: "attached", timeout: 3200 });
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      visibleText: document.body.innerText.trim().length,
    }));
    if (dimensions.width > 4096 || dimensions.height > 12000) throw new Error("Page exceeds capture dimensions");
    if (errors.length) throw new Error(errors.join("; "));
    await page.screenshot({ path: join(dir, "render.png"), fullPage: true, animations: "disabled", timeout: 12000 });
    const status = { case_id: id, arm, compiled: true, rendered: true, dimensions, blockedRequests };
    await writeFile(statusFile, JSON.stringify(status, null, 2) + "\n");
    return status;
  } catch (error) {
    const status = { case_id: id, arm, compiled: true, rendered: false, issue: String(error.message).slice(0, 500), errors, blockedRequests };
    await writeFile(statusFile, JSON.stringify(status, null, 2) + "\n");
    return status;
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
try {
  const scores = [];
  const queue = cases.flatMap(caseData => plan.arms.map(arm => [caseData, arm]));
  async function worker() {
    while (queue.length) {
      const [caseData, arm] = queue.shift();
      const state = await render(browser, caseData, arm);
      scores.push(state);
      process.stdout.write(caseData.case_id + " " + arm + (state.rendered ? " rendered\n" : " render failed: " + state.issue + "\n"));
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  scores.sort((a, b) => Number(a.case_id) - Number(b.case_id) || a.arm.localeCompare(b.arm));
  await writeFile(join(batch, "render-results.json"), JSON.stringify({
    chrome: browser.version(),
    esbuild: esbuildVersion,
    react: load("react/package.json").version,
    antd: load("antd/package.json").version,
    results: scores,
  }, null, 2) + "\n");
} finally {
  await browser.close();
}
