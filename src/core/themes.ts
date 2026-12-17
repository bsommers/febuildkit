import type { FrameOptions } from "./frame.js";
import type { TonePalette } from "./tokens.js";
import type { FrameColors, StyleObject } from "./types.js";

export interface FramekitTheme {
  name: string;
  source: string;
  canvas: string;
  panel: string;
  ink: string;
  mutedText: string;
  fonts: { sans: string; mono: string };
  radii: { card: string; pill: string };
  tones: TonePalette;
  defaults?: FrameOptions;
  confidentialityText?: string;
}

function gTone(
  solid: string,
  fg: string,
  border: string,
  overrides: Partial<FrameColors> = {},
): FrameColors {
  return {
    solid,
    contrast: "#FFFFFF",
    fg,
    subtle: "#FAFAF8",
    muted: "#FAFAF8",
    border,
    accent: "#201E20",
    surface: "#FFFFFF",
    ink: "#201E20",
    ...overrides,
  };
}

export const gisTheme: FramekitTheme = {
  name: "gis",
  source: "public sample brand theme for framekit demos",
  canvas: "#FAFAF8",
  panel: "#FFFFFF",
  ink: "#201E20",
  mutedText: "#766D66",
  fonts: {
    sans: '"Arial Nova", Arial, "Helvetica Neue", Helvetica, sans-serif',
    mono: '"SF Mono", Menlo, Consolas, monospace',
  },
  radii: { card: "12px", pill: "9999px" },
  defaults: { tone: "neutral" },
  tones: {
    neutral: gTone("#201E20", "#201E20", "#E8E4E0", {
      accent: "#766D66",
      subtle: "#F4F2F0",
      muted: "#E8E4E0",
    }),
    primary: gTone("#A15E3D", "#A15E3D", "#C7754C"),
    success: gTone("#4A7C59", "#4A7C59", "#4A7C59"),
    warning: gTone("#916700", "#916700", "#916700", { muted: "#F4F2F0" }),
    danger: gTone("#B54242", "#B54242", "#B54242"),
    info: gTone("#4A6FA5", "#4A6FA5", "#4A6FA5"),
    alt: gTone("#7E63B8", "#7E63B8", "#7E63B8"),
  },
};

export function themeCssVars(theme: FramekitTheme): StyleObject {
  return {
    "--fk-theme-canvas": theme.canvas,
    "--fk-theme-panel": theme.panel,
    "--fk-theme-ink": theme.ink,
    "--fk-theme-muted-text": theme.mutedText,
    "--fk-theme-font-sans": theme.fonts.sans,
    "--fk-theme-font-mono": theme.fonts.mono,
    "--fk-theme-radius-card": theme.radii.card,
    "--fk-theme-radius-pill": theme.radii.pill,
  };
}

export const themes = {
  gis: gisTheme,
} as const;
