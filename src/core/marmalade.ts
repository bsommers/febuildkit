import type { FramekitTheme } from "./themes.js";
import type { FrameColors } from "./types.js";

/** HUD skin id compatible with `framekit-site-skin` registry. */
export const marmaladeSkinId = "marmalade" as const;

function tone(
  solid: string,
  contrast: string,
  fg: string,
  subtle: string,
  muted: string,
  border: string,
  accent: string,
  surface: string,
  ink: string,
): FrameColors {
  return { solid, contrast, fg, subtle, muted, border, accent, surface, ink };
}

/**
 * Marmalade Dark — warm espresso canvas with roasted amber & honey accents.
 * Standalone dual-scheme {@link FramekitTheme} pack for semantic studio UIs.
 */
export const marmaladeDarkTheme: FramekitTheme = {
  name: "marmalade-dark",
  label: "// MARMALADE",
  hint: "warm espresso dark studio",
  source: "chunker visual contribution — marmalade dual-scheme skin",
  colorScheme: "dark",
  canvas: "#18120E",
  panel: "#221914",
  ink: "#F7EEE4",
  mutedText: "#BBA999",
  fonts: {
    sans: '"Inter", "Helvetica Neue", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace',
    display: '"Inter", "Helvetica Neue", system-ui, -apple-system, sans-serif',
  },
  radii: { sm: "4px", md: "8px", card: "12px", pill: "9999px" },
  defaults: { shape: "rounded", variant: "elevated", tone: "primary", elevation: "xs" },
  effects: {
    glow: "0 0 14px rgba(242, 140, 40, 0.22)",
    scanlines: "none",
    grid: "radial-gradient(rgba(247, 238, 228, 0.05) 1px, transparent 1px)",
  },
  elevation: {
    flat: "0 1px 2px rgba(0, 0, 0, 0.35)",
    raised: "0 6px 18px rgba(0, 0, 0, 0.42), 0 1px 2px rgba(0, 0, 0, 0.28)",
    overlay: "0 20px 44px rgba(0, 0, 0, 0.58)",
  },
  motion: { fast: "120ms", base: "200ms", easing: "cubic-bezier(0.2, 0, 0, 1)" },
  tones: {
    neutral: tone("#6E5A4C", "#F7EEE4", "#BBA999", "#2A2019", "#35281F", "#877162", "#BBA999", "#221914", "#F7EEE4"),
    primary: tone("#F28C28", "#18120E", "#FFAE52", "#2E2015", "#3B2818", "#9D632A", "#F28C28", "#221914", "#F7EEE4"),
    success: tone("#6FA87A", "#121A14", "#8AC492", "#1B281E", "#243527", "#4F7D59", "#6FA87A", "#221914", "#F7EEE4"),
    warning: tone("#F5C15D", "#1C1509", "#F5C15D", "#2D2412", "#3B2F16", "#9A7C33", "#F5C15D", "#221914", "#F7EEE4"),
    danger: tone("#D46A6A", "#1B0E0E", "#E88B8B", "#2E1A1A", "#3B2121", "#9B5050", "#D46A6A", "#221914", "#F7EEE4"),
    info: tone("#58A6A6", "#0E1919", "#7CC2C2", "#182626", "#203232", "#478080", "#58A6A6", "#221914", "#F7EEE4"),
  },
};

/**
 * Marmalade Light — warm cream canvas with burnt-orange marmalade accents.
 * Paired light-scheme counterpart of {@link marmaladeDarkTheme}.
 */
export const marmaladeLightTheme: FramekitTheme = {
  ...marmaladeDarkTheme,
  name: "marmalade-light",
  label: "// MARMALADE LIGHT",
  hint: "warm cream editorial studio",
  colorScheme: "light",
  canvas: "#FBF7F0",
  panel: "#FFFDF9",
  ink: "#241912",
  mutedText: "#625144",
  effects: {
    glow: "none",
    scanlines: "none",
    grid: "radial-gradient(rgba(36, 25, 18, 0.06) 1px, transparent 1px)",
  },
  elevation: {
    flat: "0 1px 2px rgba(36, 25, 18, 0.06)",
    raised: "0 4px 14px rgba(36, 25, 18, 0.08), 0 1px 2px rgba(36, 25, 18, 0.04)",
    overlay: "0 18px 40px rgba(36, 25, 18, 0.16)",
  },
  tones: {
    neutral: tone("#5A493C", "#FFFDF9", "#3D3027", "#F6F0E6", "#EDE3D4", "#8A786B", "#5A493C", "#FFFDF9", "#241912"),
    primary: tone("#B8560A", "#FFFDF9", "#9E4406", "#FDF1E5", "#F8E0C7", "#B8560A", "#B8560A", "#FFFDF9", "#241912"),
    success: tone("#3B7047", "#FFFDF9", "#2D5937", "#EDF5EE", "#DCEADF", "#3B7047", "#3B7047", "#FFFDF9", "#241912"),
    warning: tone("#8F5B05", "#FFFDF9", "#744904", "#FCF4E2", "#F5E4BE", "#8F5B05", "#8F5B05", "#FFFDF9", "#241912"),
    danger: tone("#A63A3A", "#FFFDF9", "#8A2E2E", "#FAEDED", "#F3D8D8", "#A63A3A", "#A63A3A", "#FFFDF9", "#241912"),
    info: tone("#2A6F73", "#FFFDF9", "#21585B", "#EAF4F4", "#D4E8E9", "#2A6F73", "#2A6F73", "#FFFDF9", "#241912"),
  },
};

export const marmaladeThemes = {
  skinId: marmaladeSkinId,
  dark: marmaladeDarkTheme,
  light: marmaladeLightTheme,
} as const;

/**
 * Dual-scheme CSS following Chrome Modern Web Guidance (`dark-mode`):
 * - Sets `color-scheme: light dark` on `:root`
 * - Preserves raw light/dark custom properties for fallbacks
 * - Uses `light-dark(...)` inside `@supports` with `prefers-color-scheme` fallback
 * - Customizes `accent-color` and non-animated `scrollbar-color`
 */
export const marmaladeDualSchemeCss = `:root {
  color-scheme: light dark;

  --mm-canvas-light: #fbf7f0;
  --mm-canvas-dark: #18120e;
  --mm-surface-light: #fffdf9;
  --mm-surface-dark: #221914;
  --mm-elevated-light: #f3ece1;
  --mm-elevated-dark: #2c2019;
  --mm-border-light: #d7c8b4;
  --mm-border-dark: #463529;
  --mm-ink-light: #241912;
  --mm-ink-dark: #f7eee4;
  --mm-muted-light: #625144;
  --mm-muted-dark: #bba999;
  --mm-accent-light: #b8560a;
  --mm-accent-dark: #f28c28;
  --mm-honey-light: #a67408;
  --mm-honey-dark: #f5c15d;
  --mm-scroll-track-light: #ede3d4;
  --mm-scroll-track-dark: #130e0a;
  --mm-scroll-thumb-light: #786556;
  --mm-scroll-thumb-dark: #8f7b6a;

  /* Baseline fallback for browsers without light-dark() */
  --mm-canvas: var(--mm-canvas-light);
  --mm-surface: var(--mm-surface-light);
  --mm-elevated: var(--mm-elevated-light);
  --mm-border: var(--mm-border-light);
  --mm-ink: var(--mm-ink-light);
  --mm-muted: var(--mm-muted-light);
  --mm-accent: var(--mm-accent-light);
  --mm-honey: var(--mm-honey-light);
  --mm-scroll-track: var(--mm-scroll-track-light);
  --mm-scroll-thumb: var(--mm-scroll-thumb-light);

  @media (prefers-color-scheme: dark) {
    --mm-canvas: var(--mm-canvas-dark);
    --mm-surface: var(--mm-surface-dark);
    --mm-elevated: var(--mm-elevated-dark);
    --mm-border: var(--mm-border-dark);
    --mm-ink: var(--mm-ink-dark);
    --mm-muted: var(--mm-muted-dark);
    --mm-accent: var(--mm-accent-dark);
    --mm-honey: var(--mm-honey-dark);
    --mm-scroll-track: var(--mm-scroll-track-dark);
    --mm-scroll-thumb: var(--mm-scroll-thumb-dark);
  }

  @supports (color: light-dark(white, black)) {
    --mm-canvas: light-dark(var(--mm-canvas-light), var(--mm-canvas-dark));
    --mm-surface: light-dark(var(--mm-surface-light), var(--mm-surface-dark));
    --mm-elevated: light-dark(var(--mm-elevated-light), var(--mm-elevated-dark));
    --mm-border: light-dark(var(--mm-border-light), var(--mm-border-dark));
    --mm-ink: light-dark(var(--mm-ink-light), var(--mm-ink-dark));
    --mm-muted: light-dark(var(--mm-muted-light), var(--mm-muted-dark));
    --mm-accent: light-dark(var(--mm-accent-light), var(--mm-accent-dark));
    --mm-honey: light-dark(var(--mm-honey-light), var(--mm-honey-dark));
    --mm-scroll-track: light-dark(var(--mm-scroll-track-light), var(--mm-scroll-track-dark));
    --mm-scroll-thumb: light-dark(var(--mm-scroll-thumb-light), var(--mm-scroll-thumb-dark));
  }

  /* Optional override mapping from <meta name="color-scheme"> */
  &:has(> head > meta[name="color-scheme"][content="dark"]) {
    color-scheme: dark;
  }
  &:has(> head > meta[name="color-scheme"][content="light"]) {
    color-scheme: light;
  }

  accent-color: var(--mm-accent);
  scrollbar-color: var(--mm-scroll-thumb) var(--mm-scroll-track);
}
`;
