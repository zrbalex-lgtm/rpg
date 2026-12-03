import { build } from "esbuild";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
await build({
  entryPoints: ["src/player.js", "src/admin.js"],
  outdir: "assets",
  bundle: true,
  minify: true,
  format: "esm",
  target: ["es2022", "safari16"],
  legalComments: "eof",
});
// Cache busting: stamp asset links with a content hash so browsers fetch new builds at once.
const hash = (f) =>
  createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 10);
const stamps = {
  "player.js": hash("assets/player.js"),
  "admin.js": hash("assets/admin.js"),
  "style.css": hash("assets/style.css") + hash("assets/fonts.css").slice(0, 4),
};
for (const page of ["index.html", "admin/index.html"]) {
  const html = readFileSync(page, "utf8").replace(
    /(assets\/(player\.js|admin\.js|style\.css))(\?v=[0-9a-f]+)?/g,
    (_, path, file) => `${path}?v=${stamps[file]}`,
  );
  writeFileSync(page, html);
}
