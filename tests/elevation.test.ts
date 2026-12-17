import { describe, expect, it } from "vitest";
import { elevations, elevationNames, frameStyles, tones } from "../src/core/index.js";
import { themes, themeNames, themeCssVars } from "../src/core/themes.js";

const colors = tones["primary"] as never;
const shadow = (n: keyof typeof elevations) =>
  String(elevations[n](colors)["--fk-elevation-shadow"]);
const maxAlpha = (s: string) =>
  Math.max(...[...s.matchAll(/calc\(([\d.]+) \* var\(--fk-shadow-k/g)].map((m) => +m[1]!));

describe("elevations", () => {
  it("emits distinct shadows", () => {
    const all = elevationNames.map(shadow);
    expect(new Set(all).size).toBe(all.length);
  });
  it("alpha increases none<xs<sm<md<lg<xl<2xl", () => {
    const order = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
    const a = order.map((n) => maxAlpha(shadow(n)));
    for (let i = 1; i < a.length; i++) expect(a[i]!).toBeGreaterThan(a[i - 1]!);
    expect(shadow("none")).toBe("0 0 #0000");
  });
  it("frame applies elevation var alongside variant shadow", () => {
    const s = frameStyles({ elevation: "lg" });
    expect(s["--fk-elevation-shadow"]).toBe(shadow("lg"));
    expect(String(s.boxShadow)).toContain("--fk-elevation-shadow");
  });
  it("themeCssVars emits shadow vars; dark k>=2", () => {
    for (const n of themeNames) {
      const v = themeCssVars(themes[n]);
      expect(v["--fk-shadow-rgb"]).toBeTruthy();
      const k = Number(v["--fk-shadow-k"]);
      expect(k).toBeGreaterThan(0);
      if (themes[n].colorScheme === "dark") expect(k).toBeGreaterThanOrEqual(2);
    }
  });
});
