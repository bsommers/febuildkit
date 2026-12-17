/**
 * Solid adapter — StyleObject + headless helpers with zero Solid runtime import.
 *
 * Use `style={toSolidStyle(frameStyles(...))}` and spread headless prop bags.
 * Prefer `@ark-ui/solid` in the app for full focus management; keep framekit for look.
 */
export type { StyleObject, FrameColors, CssLength } from "../core/types.js";
export {
  frameStyles,
  frameClassName,
  toCssText,
  themes,
  themeCssVars,
  type FrameOptions,
  type FramekitTheme,
} from "../core/index.js";
export * from "../widgets/index.js";
export * from "../headless/index.js";

import type { StyleObject } from "../core/types.js";
import { toCssText } from "../core/frame.js";

/** Solid `style` prop: camelCase + CSS vars; drop undefined. */
export function toSolidStyle(style: StyleObject): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(style)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export function toSolidCssText(style: StyleObject): string {
  return toCssText(style);
}
