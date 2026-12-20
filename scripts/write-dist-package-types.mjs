// The root package has no "type" field, so Node reads .js files as
// CommonJS by default. The dual build needs a marker in each dist
// folder so dist/esm loads as ESM and dist/cjs loads as CommonJS.
import { writeFileSync } from "node:fs";

writeFileSync("dist/esm/package.json", JSON.stringify({ type: "module" }) + "\n");
writeFileSync("dist/cjs/package.json", JSON.stringify({ type: "commonjs" }) + "\n");
