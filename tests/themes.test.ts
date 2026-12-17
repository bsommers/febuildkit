import { describe, expect, it } from "vitest";
import { gisTheme, themeCssVars } from "../src/core/index.js";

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

describe("gis theme contrast", () => {
  it("meets WCAG 4.5 for required pairs", () => {
    const t = gisTheme;
    expect(contrast(t.ink, t.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.ink, t.panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.mutedText, t.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.mutedText, t.panel)).toBeGreaterThanOrEqual(4.5);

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
        expect(ratio, `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("emits css vars", () => {
    const vars = themeCssVars(gisTheme);
    expect(vars["--fk-theme-canvas"]).toBe("#FAFAF8");
    expect(vars["--fk-theme-radius-card"]).toBe("12px");
  });
});
