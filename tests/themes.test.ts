import { describe, expect, it } from "vitest";
import {
  getTheme,
  themeCssVars,
  themeNames,
  themes,
  type FramekitTheme,
} from "../src/core/index.js";

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const f = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a: string, b: string): number {
  const L1 = luminance(a);
  const L2 = luminance(b);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function assertThemeContrast(t: FramekitTheme) {
  expect(contrast(t.ink, t.canvas), `${t.name} ink/canvas`).toBeGreaterThanOrEqual(4.5);
  expect(contrast(t.ink, t.panel), `${t.name} ink/panel`).toBeGreaterThanOrEqual(4.5);
  expect(contrast(t.mutedText, t.canvas), `${t.name} muted/canvas`).toBeGreaterThanOrEqual(
    4.5,
  );
  expect(contrast(t.mutedText, t.panel), `${t.name} muted/panel`).toBeGreaterThanOrEqual(4.5);

  for (const [name, c] of Object.entries(t.tones)) {
    for (const [fg, bg] of [
      [c.contrast, c.solid],
      [c.contrast, c.accent],
      [c.fg, c.surface],
      [c.fg, c.subtle],
      [c.fg, c.muted],
      [c.fg, t.canvas],
      [c.ink, c.subtle],
    ] as const) {
      const ratio = contrast(fg, bg);
      expect(ratio, `${t.name}.${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  }
}

describe("sample themes", () => {
  it("exports nine named themes including five examples", () => {
    expect(themeNames.sort()).toEqual(
      [
        "ember",
        "gis",
        "glacier",
        "grid",
        "harbor",
        "meadow",
        "neon",
        "terminal",
        "volt",
      ].sort(),
    );
    for (const name of ["harbor", "ember", "glacier", "meadow", "volt"] as const) {
      expect(themes[name].name).toBe(name);
      expect(getTheme(name)).toBe(themes[name]);
    }
  });

  it("getTheme falls back to gis", () => {
    expect(getTheme("nope").name).toBe("gis");
  });

  it.each(themeNames)("%s meets WCAG 4.5 for required pairs", (name) => {
    assertThemeContrast(themes[name]);
  });

  it("emits css vars for gis", () => {
    const vars = themeCssVars(themes.gis);
    expect(vars["--fk-theme-canvas"]).toBe("#FAFAF8");
    expect(vars["--fk-theme-radius-card"]).toBe("12px");
  });
});
