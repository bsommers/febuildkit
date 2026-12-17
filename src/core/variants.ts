import type { FrameColors, StyleObject } from "./types.js";

export const SHADOW_STACK =
  "var(--fk-variant-shadow, 0 0 #0000), var(--fk-elevation-shadow, 0 0 #0000)";

export const bw = (fallback: string) => `var(--fk-border-width, ${fallback})`;

export const mix = (c: string, pct: number, other = "transparent") =>
  `color-mix(in srgb, ${c} ${pct}%, ${other})`;

export type VariantFn = (c: FrameColors) => StyleObject;

export const HOVER_SHADOW =
  "0 12px 20px -6px rgba(15,23,42,0.18), 0 4px 8px -4px rgba(15,23,42,0.12)";

export const baseFrameStyle: StyleObject = {
  boxSizing: "border-box",
  borderStyle: "solid",
  borderWidth: bw("1px"),
  borderColor: "transparent",
  boxShadow: SHADOW_STACK,
  transitionProperty:
    "box-shadow, transform, background-color, border-color, color",
  transitionDuration: "160ms",
  transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)",
};

export const variants = {
  solid: (c) => ({
    backgroundColor: c.solid,
    color: c.contrast,
    borderColor: "transparent",
  }),
  subtle: (c) => ({
    backgroundColor: c.subtle,
    color: c.fg,
    borderColor: "transparent",
  }),
  surface: (c) => ({
    backgroundColor: c.subtle,
    color: c.fg,
    borderColor: c.border,
    borderWidth: bw("1px"),
  }),
  outline: (c) => ({
    backgroundColor: "transparent",
    color: c.fg,
    borderColor: c.border,
    borderWidth: bw("1px"),
  }),
  dashed: (c) => ({
    backgroundColor: "transparent",
    color: c.fg,
    borderColor: c.border,
    borderStyle: "dashed",
    borderWidth: bw("2px"),
  }),
  dotted: (c) => ({
    backgroundColor: "transparent",
    color: c.fg,
    borderColor: c.border,
    borderStyle: "dotted",
    borderWidth: bw("3px"),
  }),
  double: (c) => ({
    backgroundColor: "transparent",
    color: c.fg,
    borderColor: c.border,
    borderStyle: "double",
    borderWidth: bw("4px"),
  }),
  ghost: (c) => ({
    backgroundColor: "transparent",
    color: c.fg,
    borderColor: "transparent",
  }),
  elevated: (c) => ({
    backgroundColor: c.surface,
    color: c.ink,
    borderColor: mix(c.border, 45),
    "--fk-variant-shadow": "0 1px 3px rgba(15,23,42,0.12)",
  }),
  inset: (c) => ({
    backgroundColor: c.muted,
    color: c.fg,
    borderColor: "transparent",
    "--fk-variant-shadow": `inset 0 2px 6px ${mix(c.ink, 10)}`,
  }),
  glass: (c) => ({
    backgroundColor: mix(c.surface, 18),
    color: "inherit",
    borderColor: mix(c.surface, 45),
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    "--fk-variant-shadow": `0 8px 32px ${mix(c.ink, 18)}`,
  }),
  gradient: (c) => ({
    backgroundColor: c.solid,
    color: c.contrast,
    borderColor: "transparent",
    backgroundImage: `linear-gradient(135deg, ${c.solid}, ${c.accent})`,
  }),
  gradientBorder: (c) => ({
    backgroundColor: "transparent",
    color: c.ink,
    borderColor: "transparent",
    borderWidth: bw("2px"),
    borderStyle: "solid",
    backgroundImage: `linear-gradient(${c.surface}, ${c.surface}), linear-gradient(135deg, ${c.solid}, ${c.accent})`,
    backgroundOrigin: "border-box",
    backgroundClip: "padding-box, border-box",
  }),
  brutal: (c) => ({
    backgroundColor: c.subtle,
    color: c.ink,
    borderColor: c.ink,
    borderWidth: bw("2px"),
    "--fk-variant-shadow": `4px 4px 0 0 ${c.ink}`,
  }),
  neumorphic: (c) => ({
    backgroundColor: c.muted,
    color: c.fg,
    borderColor: "transparent",
    "--fk-variant-shadow": `8px 8px 16px ${mix(c.ink, 12)}, -8px -8px 16px ${mix(c.surface, 80)}`,
  }),
} as const satisfies Record<string, VariantFn>;

export type VariantName = keyof typeof variants;
export const variantNames = Object.keys(variants) as VariantName[];

export const elevations = {
  none: (_c: FrameColors) => ({ "--fk-elevation-shadow": "0 0 #0000" }),
  xs: (_c: FrameColors) => ({
    "--fk-elevation-shadow": "0 1px 2px rgba(15,23,42,0.06)",
  }),
  sm: (_c: FrameColors) => ({
    "--fk-elevation-shadow":
      "0 1px 3px rgba(15,23,42,0.10), 0 1px 2px -1px rgba(15,23,42,0.10)",
  }),
  md: (_c: FrameColors) => ({
    "--fk-elevation-shadow":
      "0 4px 6px -1px rgba(15,23,42,0.10), 0 2px 4px -2px rgba(15,23,42,0.10)",
  }),
  lg: (_c: FrameColors) => ({
    "--fk-elevation-shadow":
      "0 10px 15px -3px rgba(15,23,42,0.10), 0 4px 6px -4px rgba(15,23,42,0.10)",
  }),
  xl: (_c: FrameColors) => ({
    "--fk-elevation-shadow":
      "0 20px 25px -5px rgba(15,23,42,0.10), 0 8px 10px -6px rgba(15,23,42,0.10)",
  }),
  "2xl": (_c: FrameColors) => ({
    "--fk-elevation-shadow": "0 25px 50px -12px rgba(15,23,42,0.25)",
  }),
  inner: (_c: FrameColors) => ({
    "--fk-elevation-shadow": "inset 0 2px 4px 0 rgba(15,23,42,0.08)",
  }),
  glow: (c: FrameColors) => ({
    "--fk-elevation-shadow": `0 0 0 1px ${mix(c.solid, 35)}, 0 0 24px 2px ${mix(c.solid, 45)}`,
  }),
} as const satisfies Record<string, VariantFn>;

export type ElevationName = keyof typeof elevations;
export const elevationNames = Object.keys(elevations) as ElevationName[];
