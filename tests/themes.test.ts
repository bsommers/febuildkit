import { describe, expect, it } from "vitest";
import {
  darkThemeNames,
  getTheme,
  lightThemeNames,
  themeSkins,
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
      [c.ink, c.muted],
      [c.ink, c.surface],
    ] as const) {
      const ratio = contrast(fg, bg);
      expect(ratio, `${t.name}.${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(
      contrast(c.border, c.surface),
      `${t.name}.${name} border ${c.border} on surface ${c.surface}`,
    ).toBeGreaterThanOrEqual(3);
  }

  const dist = (a: string, b: string) => {
    const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [x, y] = [p(a), p(b)];
    return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!);
  };
  const semantic = ["success", "warning", "danger", "info"] as const;
  for (let i = 0; i < semantic.length; i++) {
    for (let j = i + 1; j < semantic.length; j++) {
      const a = t.tones[semantic[i]!]!.solid;
      const b = t.tones[semantic[j]!]!.solid;
      expect(dist(a, b), `${t.name} ${semantic[i]} vs ${semantic[j]} distinct`).toBeGreaterThanOrEqual(40);
    }
  }
}

describe("sample themes", () => {
  it("exports nine named themes including five examples", () => {
    expect([...themeNames].sort()).toEqual(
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

  it("getTheme ignores prototype keys", () => {
    for (const k of ["constructor", "toString", "__proto__"]) {
      expect(getTheme(k).name).toBe("gis");
    }
  });

  it("themeCssVars rejects unsafe values", () => {
    expect(() =>
      themeCssVars({ ...themes.gis, canvas: "red; background:url(x)" }),
    ).toThrow(/Unsafe CSS/);
  });

  it("themeCssVars rejects unsafe font stacks", () => {
    const fonts = { ...themes.gis.fonts, sans: 'a"; } body{x:y' };
    expect(() => themeCssVars({ ...themes.gis, fonts })).toThrow(/Unsafe CSS/);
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

describe("theme tokens", () => {
  it("emits extended tokens for every theme, all sanitized", () => {
    for (const name of themeNames) {
      const v = themeCssVars(themes[name]);
      for (const k of [
        "--fk-theme-glow",
        "--fk-theme-scanlines",
        "--fk-theme-grid",
        "--fk-theme-radius-sm",
        "--fk-theme-radius-md",
        "--fk-theme-elevation-raised",
        "--fk-theme-motion-base",
        "--fk-theme-font-display",
        "--fk-theme-focus-ring",
      ]) {
        expect(v[k], `${name} ${k}`).toBeTruthy();
      }
      expect(v["--fk-theme-focus-ring"]).toContain(themes[name].tones.primary!.solid);
    }
  });

  it("rejects unsafe extended token values", () => {
    expect(() =>
      themeCssVars({ ...themes.gis, effects: { glow: "red; x:y" } }),
    ).toThrow(/Unsafe CSS/);
    expect(() =>
      themeCssVars({ ...themes.gis, motion: { easing: "url(x)" } }),
    ).toThrow(/Unsafe CSS/);
  });

  it("derives skin lists from themes", () => {
    expect(lightThemeNames.sort()).toEqual(["gis", "glacier", "meadow"]);
    expect(themeSkins.map((s) => s.id)).toEqual(themeNames);
  });
});
