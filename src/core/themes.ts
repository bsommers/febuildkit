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
  /** Prefer `light` | `dark` for chrome / color-scheme. */
  colorScheme?: "light" | "dark";
}

function lightTone(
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
    accent: fg,
    surface: "#FFFFFF",
    ink: "#201E20",
    ...overrides,
  };
}

function darkTone(
  solid: string,
  fg: string,
  border: string,
  overrides: Partial<FrameColors> = {},
): FrameColors {
  return {
    solid,
    contrast: "#FFFFFF",
    fg,
    subtle: "#141A24",
    muted: "#1A2230",
    border,
    accent: fg,
    surface: "#0E141C",
    ink: "#E8EEF6",
    ...overrides,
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

/** Public sample — warm light terracotta. */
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
  colorScheme: "light",
  tones: {
    neutral: lightTone("#201E20", "#201E20", "#E8E4E0", {
      accent: "#766D66",
      subtle: "#F4F2F0",
      muted: "#E8E4E0",
    }),
    primary: lightTone("#A15E3D", "#A15E3D", "#C7754C"),
    success: lightTone("#4A7C59", "#4A7C59", "#4A7C59"),
    warning: lightTone("#916700", "#916700", "#916700"),
    danger: lightTone("#B54242", "#B54242", "#B54242"),
    info: lightTone("#4A6FA5", "#4A6FA5", "#4A6FA5"),
    alt: lightTone("#7E63B8", "#7E63B8", "#7E63B8"),
  },
};

/** TRON grid — cyan / pink HUD. */
export const gridTheme: FramekitTheme = {
  name: "grid",
  source: "example — bilism.org TRON grid",
  canvas: "#050813",
  panel: "#0A1024",
  ink: "#E2F1F8",
  mutedText: "#8CA3BF",
  fonts: fira,
  radii: { card: "8px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#8CA3BF", "#C5D4E4", "#2A3A55", {
      contrast: "#050813",
      subtle: "#0C1428",
      muted: "#121C34",
      surface: "#0A1024",
    }),
    primary: darkTone("#00F0FF", "#00F0FF", "#00F0FF", {
      contrast: "#050813",
      subtle: "#062028",
      muted: "#0A2A34",
    }),
    success: darkTone("#00FF9D", "#00FF9D", "#00FF9D", { contrast: "#050813" }),
    warning: darkTone("#FFB703", "#FFB703", "#FFB703", { contrast: "#050813" }),
    danger: darkTone("#FF007F", "#FF4DA6", "#FF007F", { contrast: "#050813" }),
    info: darkTone("#38BDF8", "#38BDF8", "#38BDF8", { contrast: "#050813" }),
    alt: darkTone("#FF4DA6", "#FF4DA6", "#FF007F", { contrast: "#050813" }),
  },
};

/** Pages neon cyan HUD. */
export const neonTheme: FramekitTheme = {
  name: "neon",
  source: "example — Pages cyan HUD",
  canvas: "#050811",
  panel: "#0B1428",
  ink: "#F0F6FC",
  mutedText: "#94A3B8",
  fonts: plex,
  radii: { card: "12px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#94A3B8", "#CBD5E1", "#334155", {
      contrast: "#050811",
      subtle: "#0C1524",
      muted: "#121C2E",
      surface: "#0B1428",
    }),
    primary: darkTone("#00E5FF", "#00E5FF", "#00E5FF", {
      contrast: "#050811",
      subtle: "#062028",
      muted: "#0A2834",
    }),
    success: darkTone("#00FF9D", "#00FF9D", "#00FF9D", { contrast: "#050811" }),
    warning: darkTone("#FFB703", "#FFB703", "#FFB703", { contrast: "#050811" }),
    danger: darkTone("#FF5C9A", "#FF5C9A", "#FF2A85", { contrast: "#050811" }),
    info: darkTone("#38BDF8", "#38BDF8", "#38BDF8", { contrast: "#050811" }),
    alt: darkTone("#C4B5FD", "#C4B5FD", "#A78BFA", { contrast: "#050811" }),
  },
};

/** IBM 3270 amber phosphor. */
export const terminalTheme: FramekitTheme = {
  name: "terminal",
  source: "example — amber phosphor terminal",
  canvas: "#0A0C08",
  panel: "#10140A",
  ink: "#FFE9A8",
  mutedText: "#A88B3D",
  fonts: {
    sans: plex.mono,
    mono: plex.mono,
  },
  radii: { card: "4px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#A88B3D", "#FFE9A8", "#5C4A1A", {
      contrast: "#0A0C08",
      subtle: "#12160C",
      muted: "#1A2010",
      surface: "#10140A",
      ink: "#FFE9A8",
    }),
    primary: darkTone("#FFB000", "#FFB000", "#FFB000", {
      contrast: "#0A0C08",
      subtle: "#1A1408",
      muted: "#241C0A",
    }),
    success: darkTone("#C8FF00", "#C8FF00", "#C8FF00", { contrast: "#0A0C08" }),
    warning: darkTone("#FFCC33", "#FFCC33", "#FFCC33", { contrast: "#0A0C08" }),
    danger: darkTone("#FF8A33", "#FF8A33", "#FF6A00", { contrast: "#0A0C08" }),
    info: darkTone("#FFCC33", "#FFCC33", "#FFCC33", { contrast: "#0A0C08" }),
    alt: darkTone("#FF8C33", "#FF8C33", "#FF6A00", { contrast: "#0A0C08" }),
  },
};

/** Deep navy + seafoam. */
export const harborTheme: FramekitTheme = {
  name: "harbor",
  source: "example — maritime navy / seafoam",
  canvas: "#071318",
  panel: "#0C1C24",
  ink: "#D7F0EA",
  mutedText: "#7AA8A0",
  fonts: plex,
  radii: { card: "10px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#7AA8A0", "#B8D9D3", "#1E3A3A", {
      contrast: "#071318",
      subtle: "#0A1820",
      muted: "#102028",
      surface: "#0C1C24",
      ink: "#D7F0EA",
    }),
    primary: darkTone("#2EC4B6", "#2EC4B6", "#2EC4B6", {
      contrast: "#071318",
      subtle: "#0A2422",
      muted: "#0E302C",
    }),
    success: darkTone("#3DDC97", "#3DDC97", "#3DDC97", { contrast: "#071318" }),
    warning: darkTone("#E9C46A", "#E9C46A", "#E9C46A", { contrast: "#071318" }),
    danger: darkTone("#FF8A6A", "#FF8A6A", "#E76F51", { contrast: "#071318" }),
    info: darkTone("#4CC9F0", "#4CC9F0", "#4CC9F0", { contrast: "#071318" }),
    alt: darkTone("#48B5C4", "#48B5C4", "#48B5C4", { contrast: "#071318" }),
  },
};

/** Charcoal + copper ember. */
export const emberTheme: FramekitTheme = {
  name: "ember",
  source: "example — industrial charcoal / copper",
  canvas: "#140E0C",
  panel: "#1C1410",
  ink: "#F3E6D8",
  mutedText: "#B08968",
  fonts: plex,
  radii: { card: "6px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#B08968", "#E8D0B8", "#4A3428", {
      contrast: "#140E0C",
      subtle: "#1A1210",
      muted: "#241814",
      surface: "#1C1410",
      ink: "#F3E6D8",
    }),
    primary: darkTone("#E8924A", "#E8924A", "#D9773A", {
      contrast: "#140E0C",
      subtle: "#241610",
      muted: "#2E1C14",
    }),
    success: darkTone("#A8D07A", "#A8D07A", "#8FBF6A", { contrast: "#140E0C" }),
    warning: darkTone("#F0C050", "#F0C050", "#E8A838", { contrast: "#140E0C" }),
    danger: darkTone("#FF7A5C", "#FF7A5C", "#E85A3C", { contrast: "#140E0C" }),
    info: darkTone("#E0A078", "#E0A078", "#C7754C", { contrast: "#140E0C" }),
    alt: darkTone("#D4A078", "#D4A078", "#A15E3D", { contrast: "#140E0C" }),
  },
};

/** Ice white + arctic blue. */
export const glacierTheme: FramekitTheme = {
  name: "glacier",
  source: "example — arctic ice / steel blue",
  canvas: "#F2F6FA",
  panel: "#FFFFFF",
  ink: "#1A2B3C",
  mutedText: "#5A7188",
  fonts: plex,
  radii: { card: "14px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "light",
  tones: {
    neutral: lightTone("#1A2B3C", "#1A2B3C", "#D0DCE8", {
      accent: "#5A7188",
      subtle: "#E8EEF4",
      muted: "#D8E2EC",
      surface: "#FFFFFF",
    }),
    primary: lightTone("#1E5A96", "#1E5A96", "#2B6CB0"),
    success: lightTone("#246B58", "#246B58", "#2F6F5E"),
    warning: lightTone("#8A5F10", "#8A5F10", "#9A6B16"),
    danger: lightTone("#9E3030", "#9E3030", "#B03A3A"),
    info: lightTone("#2F6A8F", "#2F6A8F", "#3A7CA5"),
    alt: lightTone("#3A5F94", "#3A5F94", "#4A6FA5"),
  },
};

/** Soft sage meadow. */
export const meadowTheme: FramekitTheme = {
  name: "meadow",
  source: "example — sage field / moss",
  canvas: "#F4F7F2",
  panel: "#FFFFFF",
  ink: "#1E2A1E",
  mutedText: "#5C6B5A",
  fonts: plex,
  radii: { card: "16px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "light",
  tones: {
    neutral: lightTone("#1E2A1E", "#1E2A1E", "#D5DDD2", {
      accent: "#5C6B5A",
      subtle: "#E8EEE6",
      muted: "#D8E0D4",
      surface: "#FFFFFF",
    }),
    primary: lightTone("#3E6A3D", "#3E6A3D", "#4F7A4E"),
    success: lightTone("#2F6A3C", "#2F6A3C", "#3D7A4A"),
    warning: lightTone("#7A5E18", "#7A5E18", "#8A6B20"),
    danger: lightTone("#8F3630", "#8F3630", "#A3443A"),
    info: lightTone("#366A5E", "#366A5E", "#457A6E"),
    alt: lightTone("#5A6A3A", "#5A6A3A", "#6B7A4E"),
  },
};

/** Near-black + electric lime. */
export const voltTheme: FramekitTheme = {
  name: "volt",
  source: "example — high-contrast electric lime",
  canvas: "#060806",
  panel: "#0C100C",
  ink: "#E8FFE0",
  mutedText: "#7A9A6A",
  fonts: fira,
  radii: { card: "2px", pill: "9999px" },
  defaults: { tone: "primary" },
  colorScheme: "dark",
  tones: {
    neutral: darkTone("#7A9A6A", "#C8E0B8", "#2A3A22", {
      contrast: "#060806",
      subtle: "#0A100A",
      muted: "#121812",
      surface: "#0C100C",
      ink: "#E8FFE0",
    }),
    primary: darkTone("#B8FF00", "#B8FF00", "#B8FF00", {
      contrast: "#060806",
      subtle: "#142008",
      muted: "#1A2A0A",
    }),
    success: darkTone("#00FF88", "#00FF88", "#00FF88", { contrast: "#060806" }),
    warning: darkTone("#E8FF00", "#E8FF00", "#E8FF00", { contrast: "#060806" }),
    danger: darkTone("#FF6A80", "#FF6A80", "#FF3D5A", { contrast: "#060806" }),
    info: darkTone("#7DFFB0", "#7DFFB0", "#7DFFB0", { contrast: "#060806" }),
    alt: darkTone("#C8FF40", "#C8FF40", "#88CC00", { contrast: "#060806" }),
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
  if (name in themes) return themes[name as ThemeName];
  return gisTheme;
}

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
