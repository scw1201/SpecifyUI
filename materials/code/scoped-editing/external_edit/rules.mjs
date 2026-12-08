import { readFileSync } from "node:fs";

export const selectors = {};
export const rules = JSON.parse(readFileSync(new URL("./rules.json", import.meta.url), "utf8"));
