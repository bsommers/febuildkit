import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skins = ["gis", "grid", "neon", "terminal", "harbor", "ember", "glacier", "meadow", "volt"];
const files: [string, string][] = [
  ["docs/assets/css/site.css", "code"],
  ["examples/playground/src/playground.css", "pg-code"],
];
const tokens = ["comment", "keyword", "string", "number", "title", "builtin"];

type RGBA = [number, number, number, number];
function parseColor(v: string): RGBA {
  v = v.trim();
  let m = /^#([0-9a-f]{6})$/i.exec(v);
  if (m) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(v);
  if (m) {
    const p = m[1].split(",").map((s) => parseFloat(s));
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  throw new Error(`unparseable colour ${v}`);
}
function over(fg: RGBA, bg: RGBA): RGBA {
  const a = fg[3];
  return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1) as RGBA;
}
function lum([r, g, b]: RGBA) {
  const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a: RGBA, b: RGBA) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** Custom properties declared in the `html[data-skin="x"]` block(s). */
function skinVars(css: string, skin: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = new RegExp(`html\\[data-skin="${skin}"\\]\\s*\\{([^}]*)\\}`, "g");
  for (const m of css.matchAll(re)) {
    for (const d of m[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[d[1]] = d[2].trim();
  }
  return out;
}
const generated = readFileSync(join(root, "docs/assets/css/skins.generated.css"), "utf8");

describe("code-block backgrounds follow the skin", () => {
  for (const [file, prefix] of files) {
    const css = readFileSync(join(root, file), "utf8");
    for (const skin of skins) {
      it(`${file} defines code vars for ${skin}`, () => {
        const re = new RegExp(`html\\[data-skin="${skin}"\\]\\s*\\{[^}]*--${prefix}-bg:\\s*#[0-9a-f]{6}[^}]*--${prefix}-fg:[^}]*--${prefix}-keyword:`);
        expect(css).toMatch(re);
      });

      it(`${file} ${skin}: code text and syntax tokens reach WCAG 4.5:1`, () => {
        const v = skinVars(css, skin);
        const bg = parseColor(v[`--${prefix}-bg`]);
        const bad: string[] = [];
        for (const t of ["fg", ...tokens]) {
          const r = ratio(parseColor(v[`--${prefix}-${t}`]), bg);
          if (r < 4.5) bad.push(`${t}=${r.toFixed(2)}`);
        }
        expect(bad, bad.join(" ")).toEqual([]);
      });

      it(`${file} ${skin}: inline code and border are legible against the page`, () => {
        const v = skinVars(css, skin);
        const g = skinVars(generated, skin);
        const pageRaw = prefix === "code" ? v["--bg-void"] : g["--pg-bg"];
        const page = parseColor(pageRaw);
        const bg = parseColor(v[`--${prefix}-bg`]);
        // inline code sits on color-mix(code-bg 80%, transparent) over page / panel
        const panelRaw = prefix === "code" ? v["--bg-panel"] : g["--pg-panel"];
        const panel = over(parseColor(panelRaw), page);
        for (const surface of [page, panel]) {
          const inline = over([bg[0], bg[1], bg[2], 0.8], surface);
          expect(ratio(parseColor(v[`--${prefix}-inline`] ?? v[`--${prefix}-fg`]), inline)).toBeGreaterThanOrEqual(4.5);
        }
        expect(ratio(parseColor(v[`--${prefix}-border`]), page)).toBeGreaterThanOrEqual(3);
      });
    }
  }

  it("pre rules consume the code background var", () => {
    const css = readFileSync(join(root, files[0][0]), "utf8");
    expect(css).toMatch(/pre[^{]*\{[^}]*background:\s*var\(--code-bg/);
  });

  it("highlight.js overrides out-rank hljs.css and keep the pre background", () => {
    const css = readFileSync(join(root, files[0][0]), "utf8");
    // hljs.css uses compound selectors like .hljs-title.class_ (0,2,0); ours must be >= that
    expect(css).toMatch(/html \.hljs \.hljs-title\.class_/);
    expect(css).toMatch(/html pre code\.hljs\s*\{[^}]*background:\s*transparent/);
  });
});
