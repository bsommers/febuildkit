import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lightThemeNames, themeNames, themeSkins } from "../src/core/index.js";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("site skin id parity", () => {
  it("generated JS ids and light flags match themes", () => {
    const js = read("docs/assets/js/skins.generated.js");
    const ids = [...js.matchAll(/"id":\s*"(\w+)"/g)].map((m) => m[1]);
    expect(ids).toEqual([...themeNames]);
    const light = /LIGHT_SKINS = new Set\((\[.*?\])\)/.exec(js)?.[1] ?? "[]";
    expect(JSON.parse(light)).toEqual(lightThemeNames);
    expect(themeSkins.map((s) => s.id)).toEqual([...themeNames]);
  });

  it("generated CSS has one data-skin block per theme", () => {
    const css = read("docs/assets/css/skins.generated.css");
    const ids = [...css.matchAll(/html\[data-skin="(\w+)"\] \{/g)].map((m) => m[1]);
    expect(ids).toEqual([...themeNames]);
    expect(css).not.toContain("--pg-cyan");
    expect(css).toContain("--pg-accent-alt");
  });
});
