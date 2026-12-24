/**
 * Vue 3 adapter — StyleObject + headless helpers with zero Vue runtime import.
 *
 * Bind in SFCs with `v-bind="toVueFrameAttrs({ shape: 'pill', variant: 'solid' })"`.
 * For full a11y machines, install `@ark-ui/vue` in the app and keep these
 * StyleObject factories for look.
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

/** Vue `:style` accepts camelCase objects; strip undefined for cleanliness. */
export function toVueStyle(style: StyleObject): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(style)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/** For `<style>` blocks or string bindings when an object is awkward. */
export function toVueCssText(style: StyleObject): string {
  return toCssText(style);
}

/** Ready-to-bind `{ class, style }` object for `v-bind` on any Vue element. */
export function toVueFrameAttrs(
  options: FrameOptions = {},
  palette?: TonePalette,
): { class: string; style: Record<string, string | number> } {
  return {
    class: frameClassName(options),
    style: toVueStyle(frameStyles(options, palette)),
  };
}

/** Ready-to-bind root `{ class, style }` object for theming a Vue subtree. */
export function toVueThemeAttrs(theme: FramekitTheme): {
  class: string;
  style: Record<string, string | number>;
} {
  return {
    class: `fk-theme fk-theme-${theme.name}`,
    style: toVueStyle({
      ...themeCssVars(theme),
      backgroundColor: theme.canvas,
      color: theme.ink,
      fontFamily: theme.fonts.sans,
    }),
  };
}

/** Ready-to-bind separator attrs for `v-bind` on a Vue divider element. */
export function toVueDividerAttrs(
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
    style: toVueStyle(dividerLineStyles(options, palette)),
  };
}
