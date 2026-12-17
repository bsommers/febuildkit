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
    "--fk-variant-shadow": `0 1px 3px ${sh(0.14)}`,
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

/** Theme-aware shadow colour: alpha scales with --fk-shadow-k, rgb from --fk-shadow-rgb. */
const sh = (a: number) =>
  `rgb(var(--fk-shadow-rgb, 15 23 42) / calc(${a} * var(--fk-shadow-k, 1)))`;
/** Light top-edge highlight (dark themes only; --fk-shadow-hl defaults to 0). */
const hl = (a: number) =>
  `inset 0 1px 0 0 rgb(255 255 255 / calc(${a} * var(--fk-shadow-hl, 0)))`;
/** Faint primary glow (neon/terminal/volt only; transparent by default). */
const gl = (blur: number) =>
  `0 0 ${blur}px 0 var(--fk-shadow-glow, transparent)`;

const el = (v: string) => ({ "--fk-elevation-shadow": v });

export const elevations = {
  none: (_c: FrameColors) => el("0 0 #0000"),
  xs: (_c: FrameColors) => el(`0 1px 2px 0 ${sh(0.1)}, ${hl(0.04)}`),
  sm: (_c: FrameColors) =>
    el(`0 2px 4px -1px ${sh(0.16)}, 0 1px 2px -1px ${sh(0.12)}, ${hl(0.07)}`),
  md: (_c: FrameColors) =>
    el(
      `0 6px 10px -2px ${sh(0.2)}, 0 3px 5px -3px ${sh(0.16)}, ${hl(0.1)}, ${gl(8)}`,
    ),
  lg: (_c: FrameColors) =>
    el(
      `0 14px 22px -4px ${sh(0.24)}, 0 6px 10px -4px ${sh(0.18)}, ${hl(0.14)}, ${gl(14)}`,
    ),
  xl: (_c: FrameColors) =>
    el(
      `0 24px 36px -6px ${sh(0.28)}, 0 10px 16px -6px ${sh(0.2)}, ${hl(0.18)}, ${gl(22)}`,
    ),
  "2xl": (_c: FrameColors) =>
    el(
      `0 40px 64px -10px ${sh(0.34)}, 0 18px 28px -8px ${sh(0.24)}, ${hl(0.24)}, ${gl(34)}`,
    ),
  inner: (_c: FrameColors) =>
    el(`inset 0 3px 6px 0 ${sh(0.22)}, inset 0 0 0 1px ${sh(0.08)}`),
  glow: (c: FrameColors) =>
    el(
      `0 0 0 1px ${mix(c.solid, 35)}, 0 0 24px 2px ${mix(c.solid, 45)}`,
    ),
} as const satisfies Record<string, VariantFn>;

export type ElevationName = keyof typeof elevations;
export const elevationNames = Object.keys(elevations) as ElevationName[];
