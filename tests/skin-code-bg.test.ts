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

describe("code-block backgrounds follow the skin", () => {
  for (const [file, prefix] of files) {
    const css = readFileSync(join(root, file), "utf8");
    for (const skin of skins) {
      it(`${file} defines code vars for ${skin}`, () => {
        const re = new RegExp(`html\\[data-skin="${skin}"\\]\\s*\\{[^}]*--${prefix}-bg:\\s*#[0-9a-f]{6}[^}]*--${prefix}-fg:[^}]*--${prefix}-keyword:`);
        expect(css).toMatch(re);
      });
    }
  }
  it("pre rules consume the code background var", () => {
    const css = readFileSync(join(root, files[0][0]), "utf8");
    expect(css).toMatch(/pre[^{]*\{[^}]*background:\s*var\(--code-bg/);
  });
});
