import { cpSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssDir = join(root, "docs/assets/css");
mkdirSync(cssDir, { recursive: true });

const copies = [
  ["node_modules/katex/dist/katex.min.css", "katex.min.css"],
  ["node_modules/highlight.js/styles/github-dark.min.css", "hljs.css"],
  ["node_modules/github-markdown-css/github-markdown-dark.css", "github-markdown-dark.css"],
];

for (const [from, to] of copies) {
  const src = join(root, from);
  if (!existsSync(src)) {
    console.warn(`[copy-site-css] missing ${from}`);
    if (process.env.CI) process.exit(1);
    continue;
  }
  cpSync(src, join(cssDir, to));
}

const fonts = join(root, "node_modules/katex/dist/fonts");
if (existsSync(fonts)) {
  cpSync(fonts, join(cssDir, "fonts"), { recursive: true });
}

// assets/logo.* is canonical; mirror into docs/assets for Pages.
for (const f of ["logo.svg", "logo.png"]) {
  const src = join(root, "assets", f);
  if (existsSync(src)) cpSync(src, join(root, "docs/assets", f));
}

console.log("copied site CSS → docs/assets/css/");
