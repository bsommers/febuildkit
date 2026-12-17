import { assertSafeCssValue, hasOwn } from "./css.js";
import type { FrameOptions } from "./frame.js";
import type { TonePalette } from "./tokens.js";
import type { FrameColors, StyleObject } from "./types.js";

export interface ThemeEffects {
  /** Box/text glow, e.g. `0 0 12px rgba(0, 240, 255, 0.4)`; `none` to disable. */
  glow?: string;
  /** Scanline overlay background value; `none` to disable. */
  scanlines?: string;
  /** Grid overlay background value; `none` to disable. */
  grid?: string;
}

export interface ThemeRadii {
  sm?: string;
  md?: string;
  card: string;
  pill: string;
}

export interface ThemeElevation {
  flat?: string;
  raised?: string;
  overlay?: string;
}

export interface ThemeMotion {
  fast?: string;
  base?: string;
  easing?: string;
}

export interface FramekitTheme {
  name: string;
  /** Short display label for selectors, e.g. `// GRID`. */
  label?: string;
  /** One-line description for selectors. */
  hint?: string;
  source: string;
  canvas: string;
  panel: string;
  ink: string;
  mutedText: string;
  fonts: { sans: string; mono: string; display?: string };
  radii: ThemeRadii;
  tones: TonePalette;
  defaults?: FrameOptions;
  confidentialityText?: string;
  effects?: ThemeEffects;
  elevation?: ThemeElevation;
  motion?: ThemeMotion;
  /** Chrome / color-scheme; drives light vs dark skin lists. */
  colorScheme: "light" | "dark";
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

/** Mix `a` toward `b`; `t` is the share of `a` (0..1). */
export function mixHex(a: string, b: string, t: number): string {
  const ca = parseHex(a);
  const cb = parseHex(b);
  const out = ca.map((v, i) => Math.round(v * t + cb[i]! * (1 - t)));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function lum(hex: string): number {
  const f = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = parseHex(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(a: string, b: string): number {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

interface ToneContext {
  canvas: string;
  surface: string;
  ink: string;
}

/**
 * Build a tone factory for a theme: subtle/muted tints are derived by mixing
 * the solid into the theme surface; surface and ink come from the theme.
 */
function toneKit(ctx: ToneContext) {
  return (
    solid: string,
    fg: string,
    border: string,
    overrides: Partial<FrameColors> = {},
  ): FrameColors => {
    const contrast = [ctx.canvas, "#FFFFFF", ctx.ink].reduce((best, c) =>
      ratio(c, solid) > ratio(best, solid) ? c : best,
    );
    return {
      solid,
      contrast,
      fg,
      subtle: mixHex(solid, ctx.surface, 0.07),
      muted: mixHex(solid, ctx.surface, 0.14),
      border,
      accent: fg,
      surface: ctx.surface,
      ink: ctx.ink,
      ...overrides,
    };
  };
}

const plex = {
  sans: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace',
} as const;

const fira = {
  sans: '"Fira Code", ui-monospace, Menlo, monospace',
  mono: '"Fira Code", ui-monospace, Menlo, monospace',
} as const;

const t_gis = toneKit({ canvas: "#FAFAF8", surface: "#FFFFFF", ink: "#201E20" });

/** Public sample — warm light terracotta. */
export const gisTheme: FramekitTheme = {
  name: "gis",
  label: "// GIS",
  hint: "warm light terracotta",
  source: "public sample brand theme for framekit demos",
  canvas: "#FAFAF8",
  panel: "#FFFFFF",
  ink: "#201E20",
  mutedText: "#766D66",
  fonts: {
    sans: '"Arial Nova", Arial, "Helvetica Neue", Helvetica, sans-serif',
    mono: '"SF Mono", Menlo, Consolas, monospace',
    display: '"Fraunces", Georgia, serif',
  },
  radii: { sm: "4px", md: "8px", card: "12px", pill: "9999px" },
  defaults: { tone: "neutral" },
  colorScheme: "light",
  effects: {
    glow: "none",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "0 1px 2px rgba(32, 30, 32, 0.08)",
    raised: "0 2px 8px rgba(32, 30, 32, 0.10)",
    overlay: "0 12px 32px rgba(32, 30, 32, 0.18)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_gis("#201E20", "#201E20", "#766D66", {
      accent: "#766D66",
    }),
    primary: t_gis("#8E4F2E", "#8E4F2E", "#A8613A"),
    success: t_gis("#437151", "#437151", "#437151"),
    warning: t_gis("#7F5A00", "#7F5A00", "#7F5A00"),
    danger: t_gis("#B54242", "#B54242", "#B54242"),
    info: t_gis("#3F6399", "#3F6399", "#3F6399"),
    alt: t_gis("#725AA8", "#725AA8", "#725AA8"),
  },
};

const t_grid = toneKit({ canvas: "#050813", surface: "#0A1024", ink: "#E2F1F8" });

/** TRON grid — cyan / pink HUD. */
export const gridTheme: FramekitTheme = {
  name: "grid",
  label: "// GRID",
  hint: "TRON cyan / pink",
  source: "example — TRON grid",
  canvas: "#050813",
  panel: "#0A1024",
  ink: "#E2F1F8",
  mutedText: "#8CA3BF",
  fonts: { ...fira, display: '"Orbitron", "Fira Code", sans-serif' },
  radii: { sm: "2px", md: "4px", card: "8px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 14px rgba(0, 240, 255, 0.45)",
    scanlines: "repeating-linear-gradient(0deg, rgba(0, 240, 255, 0.05) 0px, rgba(0, 240, 255, 0.05) 1px, transparent 1px, transparent 3px)",
    grid: "linear-gradient(rgba(0, 240, 255, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.08) 1px, transparent 1px)",
  },
  elevation: {
    flat: "none",
    raised: "0 0 0 1px rgba(0, 240, 255, 0.35)",
    overlay: "0 0 24px rgba(0, 240, 255, 0.35)",
  },
  motion: { fast: "90ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_grid("#8CA3BF", "#C5D4E4", "#8CA3BF"),
    primary: t_grid("#00F0FF", "#00F0FF", "#00F0FF"),
    success: t_grid("#00FF9D", "#00FF9D", "#00FF9D"),
    warning: t_grid("#FFB703", "#FFB703", "#FFB703"),
    danger: t_grid("#FF007F", "#FF4DA6", "#FF007F"),
    info: t_grid("#38BDF8", "#38BDF8", "#38BDF8"),
    alt: t_grid("#FF4DA6", "#FF4DA6", "#FF007F"),
  },
};

const t_neon = toneKit({ canvas: "#050811", surface: "#0B1428", ink: "#F0F6FC" });

/** Pages neon cyan HUD. */
export const neonTheme: FramekitTheme = {
  name: "neon",
  label: "// NEON",
  hint: "Pages cyan HUD",
  source: "example — Pages cyan HUD",
  canvas: "#050811",
  panel: "#0B1428",
  ink: "#F0F6FC",
  mutedText: "#94A3B8",
  fonts: { ...plex, display: '"Orbitron", "IBM Plex Sans", sans-serif' },
  radii: { sm: "4px", md: "8px", card: "12px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 12px rgba(0, 229, 255, 0.4)",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "none",
    raised: "0 4px 16px rgba(0, 0, 0, 0.45)",
    overlay: "0 0 28px rgba(0, 229, 255, 0.3)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_neon("#94A3B8", "#CBD5E1", "#94A3B8"),
    primary: t_neon("#00E5FF", "#00E5FF", "#00E5FF"),
    success: t_neon("#00FF9D", "#00FF9D", "#00FF9D"),
    warning: t_neon("#FFB703", "#FFB703", "#FFB703"),
    danger: t_neon("#FF5C9A", "#FF5C9A", "#FF2A85"),
    info: t_neon("#38BDF8", "#38BDF8", "#38BDF8"),
    alt: t_neon("#C4B5FD", "#C4B5FD", "#A78BFA"),
  },
};

const t_terminal = toneKit({ canvas: "#0A0C08", surface: "#10140A", ink: "#FFE9A8" });

/** IBM 3270 amber phosphor. */
export const terminalTheme: FramekitTheme = {
  name: "terminal",
  label: "// 3270",
  hint: "amber phosphor",
  source: "example — amber phosphor terminal",
  canvas: "#0A0C08",
  panel: "#10140A",
  ink: "#FFE9A8",
  mutedText: "#A88B3D",
  fonts: {
    sans: plex.mono,
    mono: plex.mono,
    display: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
  },
  radii: { sm: "0px", md: "2px", card: "4px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 8px rgba(255, 176, 0, 0.5)",
    scanlines: "repeating-linear-gradient(0deg, rgba(255, 176, 0, 0.06) 0px, rgba(255, 176, 0, 0.06) 1px, transparent 1px, transparent 3px)",
    grid: "none",
  },
  elevation: {
    flat: "none",
    raised: "0 0 0 1px rgba(255, 176, 0, 0.35)",
    overlay: "0 0 0 2px rgba(255, 176, 0, 0.6)",
  },
  motion: { fast: "90ms", base: "120ms", easing: "steps(4, end)" },
  tones: {
    neutral: t_terminal("#A88B3D", "#FFE9A8", "#A88B3D"),
    primary: t_terminal("#FFB000", "#FFB000", "#FFB000"),
    success: t_terminal("#C8FF00", "#C8FF00", "#C8FF00"),
    warning: t_terminal("#FFCC33", "#FFCC33", "#FFCC33"),
    danger: t_terminal("#FF8A33", "#FF8A33", "#FF6A00"),
    info: t_terminal("#FFF1B8", "#FFF1B8", "#FFF1B8"),
    alt: t_terminal("#FF8C33", "#FF8C33", "#FF6A00"),
  },
};

const t_harbor = toneKit({ canvas: "#071318", surface: "#0C1C24", ink: "#D7F0EA" });

/** Deep navy + seafoam. */
export const harborTheme: FramekitTheme = {
  name: "harbor",
  label: "// HARBOR",
  hint: "navy / seafoam",
  source: "example — maritime navy / seafoam",
  canvas: "#071318",
  panel: "#0C1C24",
  ink: "#D7F0EA",
  mutedText: "#7AA8A0",
  fonts: { ...plex, display: '"Orbitron", "IBM Plex Sans", sans-serif' },
  radii: { sm: "4px", md: "8px", card: "10px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 10px rgba(46, 196, 182, 0.35)",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "none",
    raised: "0 4px 14px rgba(0, 0, 0, 0.4)",
    overlay: "0 12px 32px rgba(0, 0, 0, 0.55)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_harbor("#7AA8A0", "#B8D9D3", "#7AA8A0"),
    primary: t_harbor("#2EC4B6", "#2EC4B6", "#2EC4B6"),
    success: t_harbor("#3DDC97", "#3DDC97", "#3DDC97"),
    warning: t_harbor("#E9C46A", "#E9C46A", "#E9C46A"),
    danger: t_harbor("#FF8A6A", "#FF8A6A", "#E76F51"),
    info: t_harbor("#4CC9F0", "#4CC9F0", "#4CC9F0"),
    alt: t_harbor("#48B5C4", "#48B5C4", "#48B5C4"),
  },
};

const t_ember = toneKit({ canvas: "#140E0C", surface: "#1C1410", ink: "#F3E6D8" });

/** Charcoal + copper ember. */
export const emberTheme: FramekitTheme = {
  name: "ember",
  label: "// EMBER",
  hint: "charcoal / copper",
  source: "example — industrial charcoal / copper",
  canvas: "#140E0C",
  panel: "#1C1410",
  ink: "#F3E6D8",
  mutedText: "#B08968",
  fonts: { ...plex, display: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif' },
  radii: { sm: "3px", md: "6px", card: "6px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 10px rgba(232, 146, 74, 0.35)",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "none",
    raised: "0 3px 10px rgba(0, 0, 0, 0.45)",
    overlay: "0 12px 28px rgba(0, 0, 0, 0.6)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_ember("#B08968", "#E8D0B8", "#B08968"),
    primary: t_ember("#E8924A", "#E8924A", "#D9773A"),
    success: t_ember("#A8D07A", "#A8D07A", "#8FBF6A"),
    warning: t_ember("#F0C050", "#F0C050", "#E8A838"),
    danger: t_ember("#FF7A5C", "#FF7A5C", "#E85A3C"),
    info: t_ember("#E0A078", "#E0A078", "#C7754C"),
    alt: t_ember("#D4A078", "#D4A078", "#A15E3D"),
  },
};

const t_glacier = toneKit({ canvas: "#F2F6FA", surface: "#FFFFFF", ink: "#1A2B3C" });

/** Ice white + arctic blue. */
export const glacierTheme: FramekitTheme = {
  name: "glacier",
  label: "// GLACIER",
  hint: "ice / steel blue",
  source: "example — arctic ice / steel blue",
  canvas: "#F2F6FA",
  panel: "#FFFFFF",
  ink: "#1A2B3C",
  mutedText: "#5A7188",
  fonts: { ...plex, display: '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif' },
  radii: { sm: "6px", md: "10px", card: "14px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "light",
  effects: {
    glow: "none",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "0 1px 2px rgba(26, 43, 60, 0.08)",
    raised: "0 3px 10px rgba(26, 43, 60, 0.12)",
    overlay: "0 12px 32px rgba(26, 43, 60, 0.20)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_glacier("#1A2B3C", "#1A2B3C", "#5A7188", {
      accent: "#5A7188",
    }),
    primary: t_glacier("#1E5A96", "#1E5A96", "#2B6CB0"),
    success: t_glacier("#246B58", "#246B58", "#2F6F5E"),
    warning: t_glacier("#8A5F10", "#8A5F10", "#9A6B16"),
    danger: t_glacier("#9E3030", "#9E3030", "#B03A3A"),
    info: t_glacier("#2F6A8F", "#2F6A8F", "#3A7CA5"),
    alt: t_glacier("#3A5F94", "#3A5F94", "#3F6399"),
  },
};

const t_meadow = toneKit({ canvas: "#F4F7F2", surface: "#FFFFFF", ink: "#1E2A1E" });

/** Soft sage meadow. */
export const meadowTheme: FramekitTheme = {
  name: "meadow",
  label: "// MEADOW",
  hint: "sage / moss",
  source: "example — sage field / moss",
  canvas: "#F4F7F2",
  panel: "#FFFFFF",
  ink: "#1E2A1E",
  mutedText: "#5C6B5A",
  fonts: { ...plex, display: '"Fraunces", Georgia, serif' },
  radii: { sm: "8px", md: "12px", card: "16px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "light",
  effects: {
    glow: "none",
    scanlines: "none",
    grid: "none",
  },
  elevation: {
    flat: "0 1px 2px rgba(30, 42, 30, 0.08)",
    raised: "0 3px 10px rgba(30, 42, 30, 0.12)",
    overlay: "0 12px 32px rgba(30, 42, 30, 0.20)",
  },
  motion: { fast: "120ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_meadow("#1E2A1E", "#1E2A1E", "#5C6B5A", {
      accent: "#5C6B5A",
    }),
    primary: t_meadow("#3E6A3D", "#3E6A3D", "#4F7A4E"),
    success: t_meadow("#2F6A3C", "#2F6A3C", "#3D7A4A"),
    warning: t_meadow("#7A5E18", "#7A5E18", "#8A6B20"),
    danger: t_meadow("#8F3630", "#8F3630", "#A3443A"),
    info: t_meadow("#2E6A78", "#2E6A78", "#3E7A88"),
    alt: t_meadow("#5A6A3A", "#5A6A3A", "#6B7A4E"),
  },
};

const t_volt = toneKit({ canvas: "#060806", surface: "#0C100C", ink: "#E8FFE0" });

/** Near-black + electric lime. */
export const voltTheme: FramekitTheme = {
  name: "volt",
  label: "// VOLT",
  hint: "electric lime",
  source: "example — high-contrast electric lime",
  canvas: "#060806",
  panel: "#0C100C",
  ink: "#E8FFE0",
  mutedText: "#7A9A6A",
  fonts: { ...fira, display: '"Fira Code", ui-monospace, Menlo, monospace' },
  radii: { sm: "1px", md: "2px", card: "2px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  effects: {
    glow: "0 0 12px rgba(184, 255, 0, 0.4)",
    scanlines: "none",
    grid: "linear-gradient(rgba(184, 255, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(184, 255, 0, 0.05) 1px, transparent 1px)",
  },
  elevation: {
    flat: "none",
    raised: "0 0 0 1px rgba(184, 255, 0, 0.3)",
    overlay: "0 0 24px rgba(184, 255, 0, 0.3)",
  },
  motion: { fast: "90ms", base: "180ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: t_volt("#7A9A6A", "#C8E0B8", "#7A9A6A"),
    primary: t_volt("#B8FF00", "#B8FF00", "#B8FF00"),
    success: t_volt("#00FF88", "#00FF88", "#00FF88"),
    warning: t_volt("#E8FF00", "#E8FF00", "#E8FF00"),
    danger: t_volt("#FF6A80", "#FF6A80", "#FF3D5A"),
    info: t_volt("#7DFFB0", "#7DFFB0", "#7DFFB0"),
    alt: t_volt("#C8FF40", "#C8FF40", "#88CC00"),
  },
};

export const themes = {
  gis: gisTheme,
  grid: gridTheme,
  neon: neonTheme,
  terminal: terminalTheme,
  harbor: harborTheme,
  ember: emberTheme,
  glacier: glacierTheme,
  meadow: meadowTheme,
  volt: voltTheme,
} as const;

export type ThemeName = keyof typeof themes;

export const themeNames = Object.keys(themes) as ThemeName[];

export function getTheme(name: string): FramekitTheme {
  if (hasOwn(themes, name)) return themes[name as ThemeName];
  return gisTheme;
}

export const lightThemeNames = themeNames.filter(
  (n) => themes[n].colorScheme === "light",
);
export const darkThemeNames = themeNames.filter(
  (n) => themes[n].colorScheme === "dark",
);

export function isLightTheme(name: string): boolean {
  return hasOwn(themes, name) && themes[name as ThemeName].colorScheme === "light";
}

/** Selector metadata derived from the theme objects (single source of truth). */
export const themeSkins = themeNames.map((id) => ({
  id,
  label: themes[id].label ?? `// ${id.toUpperCase()}`,
  hint: themes[id].hint ?? "",
  light: themes[id].colorScheme === "light",
}));

const safe = (n: string, v: string) => assertSafeCssValue(v, `theme.${n}`);

/** Font stacks may contain quoted family names; the quoted parts must be plain names. */
const safeFont = (n: string, v: string) => {
  if (typeof v === "string" && /^[^"']*(?:"[\w \-.]+"[^"']*|'[\w \-.]+'[^"']*)*$/.test(v)) {
    assertSafeCssValue(v.replace(/["']/g, ""), `theme.${n}`);
    return v;
  }
  return assertSafeCssValue(v, `theme.${n}`);
};

const DEFAULT_MOTION = {
  fast: "120ms",
  base: "180ms",
  easing: "cubic-bezier(0.2, 0, 0, 1)",
};

export function themeCssVars(theme: FramekitTheme): StyleObject {
  const fx = theme.effects ?? {};
  const el = theme.elevation ?? {};
  const mo = theme.motion ?? {};
  const primary = hasOwn(theme.tones, "primary")
    ? theme.tones["primary"]!.solid
    : theme.ink;
  const card = theme.radii.card;
  const dark = theme.colorScheme === "dark";
  const glowy = ["neon", "terminal", "volt"].includes(theme.name);
  const vars: StyleObject = {
    "--fk-shadow-rgb": safe("shadow.rgb", dark ? "0 0 0" : "15 23 42"),
    "--fk-shadow-k": safe("shadow.k", dark ? "2.5" : "1"),
    "--fk-shadow-hl": safe("shadow.hl", dark ? "1" : "0"),
    "--fk-shadow-glow": safe(
      "shadow.glow",
      glowy ? `color-mix(in srgb, ${primary} 40%, transparent)` : "transparent",
    ),
    "--fk-theme-canvas": safe("canvas", theme.canvas),
    "--fk-theme-panel": safe("panel", theme.panel),
    "--fk-theme-ink": safe("ink", theme.ink),
    "--fk-theme-muted-text": safe("mutedText", theme.mutedText),
    "--fk-theme-font-sans": safeFont("fonts.sans", theme.fonts.sans),
    "--fk-theme-font-mono": safeFont("fonts.mono", theme.fonts.mono),
    "--fk-theme-font-display": safeFont(
      "fonts.display",
      theme.fonts.display ?? theme.fonts.sans,
    ),
    "--fk-theme-radius-sm": safe("radii.sm", theme.radii.sm ?? "4px"),
    "--fk-theme-radius-md": safe("radii.md", theme.radii.md ?? "8px"),
    "--fk-theme-radius-card": safe("radii.card", card),
    "--fk-theme-radius-pill": safe("radii.pill", theme.radii.pill),
    "--fk-theme-glow": safe("effects.glow", fx.glow ?? "none"),
    "--fk-theme-scanlines": safe("effects.scanlines", fx.scanlines ?? "none"),
    "--fk-theme-grid": safe("effects.grid", fx.grid ?? "none"),
    "--fk-theme-elevation-flat": safe("elevation.flat", el.flat ?? "none"),
    "--fk-theme-elevation-raised": safe(
      "elevation.raised",
      el.raised ?? "0 2px 8px rgba(0, 0, 0, 0.12)",
    ),
    "--fk-theme-elevation-overlay": safe(
      "elevation.overlay",
      el.overlay ?? "0 12px 32px rgba(0, 0, 0, 0.24)",
    ),
    "--fk-theme-motion-fast": safe("motion.fast", mo.fast ?? DEFAULT_MOTION.fast),
    "--fk-theme-motion-base": safe("motion.base", mo.base ?? DEFAULT_MOTION.base),
    "--fk-theme-motion-easing": safe(
      "motion.easing",
      mo.easing ?? DEFAULT_MOTION.easing,
    ),
    "--fk-theme-focus-ring": safe(
      "focus",
      `0 0 0 2px ${theme.canvas}, 0 0 0 4px ${primary}`,
    ),
  };
  return vars;
}
