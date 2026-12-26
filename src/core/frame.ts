import { hasOwn, stripUndefined, toLength } from "./css.js";
import { shapes, type ShapeName } from "./shapes.js";
import { puzzleMask, type PuzzleEdges } from "./puzzle.js";
import {
  fromScale,
  radii,
  space,
  tones,
  validateToneSlots,
  type RadiusName,
  type SpaceName,
  type ToneName,
  type TonePalette,
} from "./tokens.js";
import type { CssLength, FrameColors, StyleObject } from "./types.js";
import {
  HOVER_SHADOW,
  baseFrameStyle,
  elevations,
  variants,
  type ElevationName,
  type VariantName,
} from "./variants.js";

export interface FrameOptions {
  shape?: ShapeName;
  variant?: VariantName;
  tone?: ToneName | string;
  elevation?: ElevationName;
  radius?: RadiusName | CssLength;
  padding?: SpaceName | CssLength;
  cut?: CssLength;
  borderWidth?: CssLength;
  interactive?: boolean;
  /** Puzzle edges [top, right, bottom, left]; used only when shape === "puzzle". */
  edges?: PuzzleEdges;
}

export const frameDefaults: Required<
  Pick<
    FrameOptions,
    "shape" | "variant" | "tone" | "elevation" | "radius" | "padding"
  >
> = {
  shape: "rounded",
  variant: "outline",
  tone: "neutral",
  elevation: "none",
  radius: "md",
  padding: "md",
};

const validatedPalettes = new WeakSet<object>();
const warnedTones = new Set<string>();

function isProd(): boolean {
  try {
    const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
      .process?.env;
    return env?.NODE_ENV === "production";
  } catch {
    return false;
  }
}

export function resolveTone(
  tone: string | undefined,
  palette: TonePalette = tones,
): FrameColors {
  const name = tone ?? "neutral";
  let colors: FrameColors | undefined;
  if (hasOwn(palette, name)) colors = palette[name];
  else if (hasOwn(tones, name)) colors = tones[name as ToneName];

  if (colors) {
    if (!validatedPalettes.has(colors)) {
      validateToneSlots(colors, name);
      validatedPalettes.add(colors);
    }
    return colors;
  }

  if (!isProd() && !warnedTones.has(name)) {
    warnedTones.add(name);
    console.warn(
      `[framekit] Unknown tone "${name}", falling back to "neutral".`,
    );
  }
  return tones.neutral;
}

function resolveNamed<T extends string>(
  map: Record<string, unknown>,
  name: string | undefined,
  fallback: T,
): T {
  if (name && hasOwn(map, name)) return name as T;
  return fallback;
}

export function frameStyles(
  options: FrameOptions = {},
  palette?: TonePalette,
): StyleObject {
  const o = {
    ...frameDefaults,
    ...stripUndefined(options as Record<string, unknown>),
  } as typeof frameDefaults & FrameOptions;

  const colors = resolveTone(o.tone, palette ?? tones);
  const shapeName = resolveNamed<ShapeName>(shapes, o.shape, "rounded");
  const variantName = resolveNamed(variants, o.variant, "outline");
  const elevationName = resolveNamed(elevations, o.elevation, "none");

  const shape = shapes[shapeName];
  const variantStyle = variants[variantName](colors);
  const elevationStyle = elevations[elevationName](colors);

  const style: StyleObject = {
    ...baseFrameStyle,
    ...variantStyle,
    ...shape.style,
    ...(shapeName === "puzzle" ? puzzleMask(o.edges) : {}),
    ...elevationStyle,
    "--fk-radius": fromScale(radii, o.radius ?? "md", "radius"),
    "--fk-focus-ring": colors.solid,
    padding: fromScale(space, o.padding ?? "md", "padding"),
  };

  if (o.cut != null) style["--fk-cut"] = toLength(o.cut, "cut");
  if (o.borderWidth != null) {
    style["--fk-border-width"] = toLength(o.borderWidth, "borderWidth");
  }
  if (o.interactive) {
    style["--fk-hover-shadow"] = HOVER_SHADOW;
    style.cursor = "pointer";
  }

  return style;
}

export function frameClassName(opts: {
  shape?: string;
  variant?: string;
  interactive?: boolean;
}): string {
  const shape = resolveNamed(shapes, opts.shape, "rounded");
  const variant = resolveNamed(variants, opts.variant, "outline");
  const parts = [
    "fk-frame",
    `fk-shape-${shape}`,
    `fk-variant-${variant}`,
  ];
  if (opts.interactive) parts.push("fk-interactive");
  return parts.join(" ");
}

const UNITLESS = new Set([
  "animationIterationCount",
  "aspectRatio",
  "borderImageSlice",
  "columnCount",
  "columns",
  "flex",
  "flexGrow",
  "flexShrink",
  "fontWeight",
  "gridArea",
  "gridColumn",
  "gridColumnEnd",
  "gridColumnStart",
  "gridRow",
  "gridRowEnd",
  "gridRowStart",
  "lineHeight",
  "opacity",
  "order",
  "orphans",
  "tabSize",
  "widows",
  "zIndex",
  "zoom",
]);

const PROP_NAME = /^(--[A-Za-z0-9_-]+|[A-Za-z][A-Za-z0-9]*)$/;
const UNSAFE_VALUE = /[;{}<>\\\n\r\f]|\/\*/;

function toKebab(prop: string): string {
  if (prop.startsWith("--")) return prop;
  return prop
    .replace(/^Webkit/, "-webkit")
    .replace(/^Moz/, "-moz")
    .replace(/^ms/, "-ms")
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase();
}

/** Add `px` to bare numbers, as React does; Vue and Solid style bindings don't. */
export function toUnitStyle(style: StyleObject): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [prop, v] of Object.entries(style)) {
    if (v === undefined) continue;
    out[prop] =
      typeof v === "number" && v !== 0 && !prop.startsWith("--") && !UNITLESS.has(prop)
        ? `${v}px`
        : v;
  }
  return out;
}

export function toCssText(style: StyleObject): string {
  const parts: string[] = [];
  for (const [prop, raw] of Object.entries(style)) {
    if (raw === null || raw === undefined || raw === "") continue;
    if (!PROP_NAME.test(prop)) {
      throw new TypeError(`[framekit] Invalid CSS property name: ${prop}`);
    }
    let value: string;
    if (typeof raw === "number") {
      if (!Number.isFinite(raw)) {
        throw new TypeError(`[framekit] Unsafe CSS value for "${prop}": ${raw}`);
      }
      value =
        raw === 0 || prop.startsWith("--") || UNITLESS.has(prop)
          ? String(raw)
          : `${raw}px`;
    } else {
      value = String(raw);
      if (UNSAFE_VALUE.test(value)) {
        throw new TypeError(
          `[framekit] Unsafe CSS value for "${prop}": ${value.slice(0, 80)}`,
        );
      }
    }
    parts.push(`${toKebab(prop)}: ${value};`);
  }
  return parts.join(" ");
}
