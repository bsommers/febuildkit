import { toLength } from "./css.js";
import { resolveTone } from "./frame.js";
import type { TonePalette } from "./tokens.js";
import type { CssLength, FrameColors, StyleObject } from "./types.js";

export const dividerVariants = [
  "solid",
  "dashed",
  "dotted",
  "double",
  "gradient",
  "fade",
] as const;

export type DividerVariant = (typeof dividerVariants)[number];

export interface DividerOptions {
  variant?: DividerVariant;
  tone?: string;
  thickness?: CssLength;
  orientation?: "horizontal" | "vertical";
}

export function dividerLineStyles(
  opts: DividerOptions = {},
  palette?: TonePalette,
): StyleObject {
  return dividerLineStylesFromColors(
    opts,
    resolveTone(opts.tone ?? "neutral", palette),
  );
}

export function dividerLineStylesFromColors(
  opts: DividerOptions,
  c: FrameColors,
): StyleObject {
  const variant = opts.variant ?? "solid";
  const orientation = opts.orientation ?? "horizontal";
  const t = toLength(
    opts.thickness ?? (variant === "double" ? 3 : 1),
    "thickness",
  );

  const base: StyleObject =
    orientation === "vertical"
      ? {
          alignSelf: "stretch",
          width: "auto",
          minHeight: "1em",
          flexShrink: 0,
        }
      : {
          width: "100%",
          height: "auto",
          flexGrow: 1,
        };

  if (variant === "gradient" || variant === "fade") {
    const dir = orientation === "vertical" ? "to bottom" : "to right";
    const image =
      variant === "gradient"
        ? `linear-gradient(${dir}, ${c.solid}, ${c.accent})`
        : `linear-gradient(${dir}, transparent, ${c.border}, transparent)`;
    return {
      ...base,
      border: 0,
      backgroundImage: image,
      ...(orientation === "vertical" ? { width: t } : { height: t }),
    };
  }

  const borderSide =
    orientation === "vertical"
      ? { borderLeft: `${t} ${variant} ${c.border}` }
      : { borderTop: `${t} ${variant} ${c.border}` };

  return {
    ...base,
    border: 0,
    ...borderSide,
  };
}

export function dividerLabelledStyles(
  orientation: "horizontal" | "vertical" = "horizontal",
): StyleObject {
  return orientation === "vertical"
    ? {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        alignSelf: "stretch",
      }
    : {
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
      };
}

export const dividerLabelStyle: StyleObject = {
  fontSize: "0.8125em",
  fontWeight: 500,
  whiteSpace: "nowrap",
  opacity: 0.75,
};
