const fs = require("node:fs");
const path = require("node:path");
const { transformSync } = require("esbuild");
try {
  const source = fs.readFileSync(process.argv[2], "utf8");
  const parsed = transformSync(source,{loader:"jsx",sourcefile:path.basename(process.argv[2]),format:"esm"});
  if (!/export\s*(?:default\b|\{[^}]*\bas default\b)/.test(parsed.code)) throw Error("Missing default export");
  for (const entry of parsed.code.matchAll(/(?:\bfrom\s+|\bimport\s*)(["'])(\.?\.?[^"']+)\1/g)) {
    const id=entry[2];
    if(id.startsWith(".") || id.startsWith("/") || id.includes("://")) throw Error(`Standalone JSX cannot import ${id}`);
  }
} catch (error) {
  process.stderr.write(error.message);
  process.exitCode = 1;
}
