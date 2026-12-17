import { assertSafeCssValue, hasOwn, toLength } from "./css.js";
import type { CssLength, FrameColors } from "./types.js";

export const radii = {
  none: "0px",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  "2xl": "24px",
  full: "9999px",
} as const;

export type RadiusName = keyof typeof radii;

export const space = {
  "0": "0px",
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  "2xl": "48px",
} as const;

export type SpaceName = keyof typeof space;

export function fromScale(
  scale: Record<string, string>,
  value: string | number,
  name = "scale",
): string {
  if (typeof value === "number") return toLength(value, name);
  if (hasOwn(scale, value)) return scale[value]!;
  return toLength(value, name);
}

function tone(
  solid: string,
  fg: string,
  border: string,
  extras: Partial<FrameColors> = {},
): FrameColors {
  return {
    solid,
    contrast: "#FFFFFF",
    fg,
    subtle: "#F8FAFC",
    muted: "#F1F5F9",
    border,
    accent: solid,
    surface: "#FFFFFF",
    ink: "#0F172A",
    ...extras,
  };
}

/** Built-in tones (OPEN-QUESTIONS Q3). */
export const tones = {
  neutral: tone("#334155", "#334155", "#CBD5E1", {
    accent: "#64748B",
    subtle: "#F8FAFC",
    muted: "#F1F5F9",
  }),
  primary: tone("#2563EB", "#1D4ED8", "#93C5FD"),
  success: tone("#15803D", "#166534", "#86EFAC"),
  warning: tone("#A16207", "#854D0E", "#FDE047"),
  danger: tone("#DC2626", "#B91C1C", "#FCA5A5"),
  info: tone("#0284C7", "#0369A1", "#7DD3FC"),
} as const satisfies Record<string, FrameColors>;

export type ToneName = keyof typeof tones;
export type TonePalette = Record<string, FrameColors>;

const SLOT_KEYS: (keyof FrameColors)[] = [
  "solid",
  "contrast",
  "fg",
  "subtle",
  "muted",
  "border",
  "accent",
  "surface",
  "ink",
];

export function createTone(
  solid: string,
  overrides: Partial<FrameColors> = {},
): FrameColors {
  assertSafeCssValue(solid, "solid");
  for (const [k, v] of Object.entries(overrides)) {
    if (v !== undefined) assertSafeCssValue(v, k);
  }
  const base = tone(solid, solid, solid);
  return { ...base, solid, ...overrides };
}

export function validateToneSlots(colors: FrameColors, toneName: string): void {
  for (const slot of SLOT_KEYS) {
    assertSafeCssValue(colors[slot], `${toneName}.${slot}`);
  }
}

export type { CssLength };
