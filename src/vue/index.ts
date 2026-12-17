/**
 * Vue 3 adapter — StyleObject + headless helpers with zero Vue runtime import.
 *
 * Bind in SFCs with `:style="frameStyle"` / `v-bind="triggerProps"`.
 * For full a11y machines, install `@ark-ui/vue` in the app and keep these
 * StyleObject factories for look.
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
