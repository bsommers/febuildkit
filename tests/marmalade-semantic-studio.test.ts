import { describe, expect, it } from "vitest";
import {
  marmaladeDarkTheme,
  marmaladeDualSchemeCss,
  marmaladeLightTheme,
  marmaladeSkinId,
  marmaladeThemes,
  themeCssVars,
  validateToneSlots,
} from "../src/core/index.js";
import { framekitThemeToLumagrid } from "../src/peers/lumagrid.js";
import {
  boundaryPill,
  chunkSurfaceCard,
  telemetryRibbon,
  topLayerLightboxCss,
  topLayerLightboxDialog,
} from "../src/widgets/index.js";

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const f = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a: string, b: string): number {
  const L1 = luminance(a);
  const L2 = luminance(b);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
}

describe("marmalade dual-scheme theme pack", () => {
  it("exports paired dark and light FramekitThemes with valid tone slots", () => {
    expect(marmaladeSkinId).toBe("marmalade");
    expect(marmaladeThemes.dark).toBe(marmaladeDarkTheme);
    expect(marmaladeThemes.light).toBe(marmaladeLightTheme);
    expect(marmaladeDarkTheme.colorScheme).toBe("dark");
    expect(marmaladeLightTheme.colorScheme).toBe("light");

    for (const theme of [marmaladeDarkTheme, marmaladeLightTheme]) {
      for (const [name, colors] of Object.entries(theme.tones)) {
        expect(() => validateToneSlots(colors, name)).not.toThrow();
      }
      const vars = themeCssVars(theme);
      expect(vars["--fk-theme-canvas"]).toBe(theme.canvas);
      const bridge = framekitThemeToLumagrid(theme);
      expect(bridge.background).toBe(theme.canvas);
      expect(bridge.surface).toBe(theme.panel);
      expect(bridge.primary).toBe(theme.tones.primary!.solid);
    }
  });

  it("meets WCAG 4.5 text contrast and 3.0 border contrast", () => {
    for (const t of [marmaladeDarkTheme, marmaladeLightTheme]) {
      expect(contrast(t.ink, t.canvas), `${t.name} ink/canvas`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.ink, t.panel), `${t.name} ink/panel`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.mutedText, t.canvas), `${t.name} muted/canvas`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.mutedText, t.panel), `${t.name} muted/panel`).toBeGreaterThanOrEqual(4.5);
      for (const [name, c] of Object.entries(t.tones)) {
        expect(contrast(c.contrast, c.solid), `${t.name}.${name} contrast/solid`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.fg, c.surface), `${t.name}.${name} fg/surface`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.border, c.surface), `${t.name}.${name} border/surface`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("emits Chrome Modern Web Guidance dual-scheme CSS", () => {
    expect(marmaladeDualSchemeCss).toContain("color-scheme: light dark");
    expect(marmaladeDualSchemeCss).toContain("prefers-color-scheme: dark");
    expect(marmaladeDualSchemeCss).toContain("@supports (color: light-dark(white, black))");
    expect(marmaladeDualSchemeCss).toContain("accent-color:");
    expect(marmaladeDualSchemeCss).toContain("scrollbar-color:");
  });
});

describe("semantic studio widget surfaces", () => {
  it("builds StyleObject surfaces for telemetry, chunks, pills, and lightbox", () => {
    const ribbon = telemetryRibbon({ minTileWidth: 120 });
    expect(ribbon.display).toBe("grid");
    expect(ribbon.gridTemplateColumns).toBe("repeat(auto-fit, minmax(120px, 1fr))");

    const activeCard = chunkSurfaceCard({ active: true, compact: true });
    expect(activeCard.display).toBe("flex");
    expect(String(activeCard.border)).toContain("1.5px solid");

    const idleCard = chunkSurfaceCard();
    expect(String(idleCard.border)).toContain("1px solid");

    for (const kind of ["valley", "token-cap", "heading", "graphic"] as const) {
      const pill = boundaryPill({ kind });
      expect(pill.display).toBe("inline-flex");
    }

    const dialog = topLayerLightboxDialog({ maxWidth: "720px" });
    expect(dialog.width).toBe("min(92vw, 720px)");
    expect(dialog.overscrollBehavior).toBe("contain");
    expect(dialog.display).toBeUndefined();
  });

  it("emits top-layer dialog CSS with starting-style, allow-discrete, and reduced motion", () => {
    expect(topLayerLightboxCss).toContain("overscroll-behavior: contain");
    expect(topLayerLightboxCss).toContain("@starting-style");
    expect(topLayerLightboxCss).toContain("transition-behavior: allow-discrete");
    expect(topLayerLightboxCss).toContain("prefers-reduced-motion: no-preference");
    expect(topLayerLightboxCss).toContain("prefers-reduced-motion: reduce");
    expect(topLayerLightboxCss).toContain("data-closing");
  });
});
