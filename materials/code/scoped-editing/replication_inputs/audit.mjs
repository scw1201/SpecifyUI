import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { createServer } from "vite";
import { checkInteraction } from "./interactions.mjs";

const cases = JSON.parse(await readFile("cases.json", "utf8"));
const server = await createServer({ cacheDir: ".vite-cache", server: { host: "127.0.0.1" }, logLevel: "warn" });
await server.listen();
const address = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.SPECIFYUI_CHROME,
  headless: true,
});
const report = {};
const selection = process.argv.slice(2);
try {
  for (const fixture of cases.filter(item => !selection.length || selection.includes(item.id))) {
    const folder = `fixtures/${fixture.id}`;
    if (!existsSync(`${folder}/App.jsx`)) {
      report[fixture.id] = { ready: false, issue: "missing JSX" };
      continue;
    }
    const spec = JSON.parse(await readFile(`${folder}/spec.json`, "utf8"));
    const ids = spec.Page_Composition.Sections.flatMap(section => [
      section.Data_Section_Id,
      ...(section.Contained_Components ?? []).map(node => node.Data_Component_Id),
    ]).filter(Boolean);
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const errors = [];
    const blockedExternal = [];
    await page.route("**/*", route => {
      const url = route.request().url();
      if (url.startsWith(address) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      blockedExternal.push(new URL(url).hostname);
      return route.abort();
    });
    page.on("pageerror", error => errors.push(error.message));
    try {
      const open = async () => {
        await page.goto(`${address}?fixture=${fixture.id}`);
        await page.locator("#root > :visible").first().waitFor({ timeout: 3500 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(200);
      };
      await open();
      const state = await page.evaluate(({ ids, charts, tables }) => {
        const matching = (id) => [...document.querySelectorAll("[data-spec]")].filter(node => node.dataset.spec === id);
        const rects = Object.fromEntries(ids.map(id => {
          const matches = matching(id);
          const r = matches[0]?.getBoundingClientRect();
          return [id, r ? { x: r.x, y: r.y, width: r.width, height: r.height, count: matches.length } : null];
        }));
        return {
          missing: ids.filter(id => !rects[id]),
          duplicates: ids.filter(id => rects[id]?.count > 1),
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
          charts: Object.fromEntries(charts.map(id => {
            const owner = matching(id)[0];
            const svgs = owner?.matches("svg") ? [owner] : Array.from(owner?.querySelectorAll("svg") ?? []);
            return [id, svgs.some(svg => {
              const rect = svg.getBoundingClientRect();
              return rect.width > 30 && rect.height > 20 &&
                svg.querySelectorAll("path,polyline,circle,rect,line,polygon").length > 0;
            })];
          })),
          tables: Object.fromEntries(tables.map(id => [
            id, matching(id)[0]?.querySelectorAll("tbody tr:has(td:not([colspan]))").length ?? 0,
          ])),
          sectionRects: rects,
        };
      }, { ids, charts: fixture.charts, tables: fixture.tables });
      const first = await page.screenshot({ path: `${folder}/baseline.png`, fullPage: true, animations: "disabled" });
      await open();
      const second = await page.screenshot({ fullPage: true, animations: "disabled" });
      if (!first.equals(second)) await writeFile(`${folder}/baseline-repeat.png`, second);
      const interaction = await checkInteraction(page, fixture).catch(() => false);
      report[fixture.id] = {
        rendered: true, stable: first.equals(second), interaction, errors, blockedExternal, ...state,
        ready: first.equals(second) && interaction && !errors.length && !blockedExternal.length
          && !state.missing.length && !state.duplicates.length && !state.horizontalOverflow
          && Object.values(state.charts).every(Boolean) && Object.values(state.tables).every(rows => rows >= 4),
      };
    } catch (error) {
      report[fixture.id] = { ready: false, rendered: false, issue: error.message, errors, blockedExternal };
    } finally {
      await page.close();
    }
    const result = report[fixture.id];
    console.log(fixture.id, result.ready ? "ready" : "needs baseline review",
      JSON.stringify({ missing: result.missing, duplicates: result.duplicates, overflow: result.horizontalOverflow,
        stable: result.stable, interaction: result.interaction, charts: result.charts, tables: result.tables, issue: result.issue }));
  }
} finally {
  const prior = selection.length && existsSync("baseline-audit.json") ? JSON.parse(await readFile("baseline-audit.json", "utf8")) : {};
  await writeFile("baseline-audit.json", JSON.stringify({ ...prior, ...report }, null, 2) + "\n");
  await browser.close();
  await server.close();
}
