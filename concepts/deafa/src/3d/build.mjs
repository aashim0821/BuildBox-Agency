// node concepts/deafa/src/3d/build.mjs  (needs three + esbuild installed, see README)
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";
const here = path.dirname(fileURLToPath(import.meta.url));
await build({
  entryPoints: [path.join(here, "world3d.js")], bundle: true, minify: true, format: "iife",
  target: "es2019", outfile: path.join(here, "../../site/assets/world3d.js"), legalComments: "eof",
  nodePaths: [process.env.NODE_PATH || ""].filter(Boolean)
});
