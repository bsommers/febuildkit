/**
 * Solid adapter — StyleObject + headless helpers with zero Solid runtime import.
 *
 * Use `<div {...toSolidFrameAttrs({ shape: "pill", variant: "solid" })} />`
 * and spread headless prop bags.
 * Prefer `@ark-ui/solid` in the app for full focus management; keep framekit for look.
 */
export type { StyleObject, FrameColors, CssLength } from "../core/types.js";
export {
  frameStyles,
  frameClassName,
  dividerLineStyles,
  toCssText,
  themes,
  themeCssVars,
  type FrameOptions,
  type DividerOptions,
  type FramekitTheme,
  type TonePalette,
} from "../core/index.js";
export * from "../widgets/index.js";
export * from "../headless/index.js";

import type { StyleObject } from "../core/types.js";
import {
  dividerLineStyles,
  frameClassName,
  frameStyles,
  themeCssVars,
  type DividerOptions,
  type FramekitTheme,
  type FrameOptions,
  type TonePalette,
} from "../core/index.js";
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

/** Ready-to-spread `{ class, style }` object for Solid JSX elements. */
export function toSolidFrameAttrs(
  options: FrameOptions = {},
  palette?: TonePalette,
): { class: string; style: Record<string, string | number> } {
  return {
    class: frameClassName(options),
    style: toSolidStyle(frameStyles(options, palette)),
  };
}

/** Ready-to-spread root `{ class, style }` object for theming a Solid subtree. */
export function toSolidThemeAttrs(theme: FramekitTheme): {
  class: string;
  style: Record<string, string | number>;
} {
  return {
    class: `fk-theme fk-theme-${theme.name}`,
    style: toSolidStyle({
      ...themeCssVars(theme),
      backgroundColor: theme.canvas,
      color: theme.ink,
      fontFamily: theme.fonts.sans,
    }),
  };
}

/** Ready-to-spread separator attrs for Solid JSX divider elements. */
export function toSolidDividerAttrs(
  options: DividerOptions = {},
  palette?: TonePalette,
): {
  role: "separator";
  "aria-orientation": "horizontal" | "vertical";
  class: string;
  style: Record<string, string | number>;
} {
  const orientation = options.orientation ?? "horizontal";
  return {
    role: "separator",
    "aria-orientation": orientation,
    class: "fk-divider",
    style: toSolidStyle(dividerLineStyles(options, palette)),
  };
}
