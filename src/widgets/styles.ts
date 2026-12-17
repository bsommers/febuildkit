import {
  frameStyles,
  type FrameOptions,
  type StyleObject,
} from "../core/index.js";

function base(opts: FrameOptions = {}): StyleObject {
  return frameStyles({
    shape: "rounded",
    variant: "outline",
    tone: "neutral",
    elevation: "none",
    padding: "sm",
    ...opts,
  });
}

/** Primitives */
export function buttonStyles(
  opts: FrameOptions & { size?: "sm" | "md" | "lg" } = {},
): StyleObject {
  const pad =
    opts.size === "sm"
      ? "6px 12px"
      : opts.size === "lg"
        ? "12px 20px"
        : "8px 16px";
  return {
    ...base({
      variant: "solid",
      tone: "primary",
      shape: "rounded",
      interactive: true,
      ...opts,
      padding: opts.padding ?? pad,
    }),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontWeight: 600,
    fontSize: opts.size === "sm" ? "0.8125rem" : "0.9375rem",
    lineHeight: 1.2,
    textDecoration: "none",
    appearance: "none",
  };
}

export function badgeStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "pill",
      variant: "subtle",
      padding: "2px 10px",
      ...opts,
    }),
    display: "inline-flex",
    alignItems: "center",
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.02em",
  };
}

export function avatarStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "circle",
      variant: "subtle",
      padding: "0",
      ...opts,
    }),
    width: 40,
    height: 40,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "0.875rem",
    overflow: "hidden",
  };
}

export function progressTrackStyles(): StyleObject {
  return {
    ...base({ variant: "subtle", padding: "0", shape: "pill" }),
    height: 8,
    width: "100%",
    overflow: "hidden",
  };
}

export function progressFillStyles(
  pct: number,
  opts: FrameOptions = {},
): StyleObject {
  const p = Math.max(0, Math.min(100, pct));
  return {
    ...base({ variant: "solid", tone: "primary", padding: "0", shape: "pill", ...opts }),
    height: "100%",
    width: `${p}%`,
    borderRadius: "inherit",
  };
}

export function skeletonStyles(): StyleObject {
  return {
    ...base({ variant: "subtle", padding: "0" }),
    backgroundColor: "#E8E4E0",
    borderRadius: "var(--fk-radius, 8px)",
    minHeight: 16,
  };
}

export function alertStyles(
  opts: FrameOptions & { kind?: "info" | "success" | "warning" | "danger" } = {},
): StyleObject {
  const tone = opts.kind ?? opts.tone ?? "info";
  return {
    ...base({
      variant: "subtle",
      tone,
      elevation: "sm",
      padding: "md",
      ...opts,
    }),
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
  };
}

export function formFieldStyles(): StyleObject {
  return { display: "flex", flexDirection: "column", gap: 6, width: "100%" };
}

export function inputStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "surface",
      tone: "neutral",
      padding: "8px 12px",
      ...opts,
    }),
    width: "100%",
    font: "inherit",
    outline: "none",
  };
}

export function labelStyles(): StyleObject {
  return {
    fontSize: "0.8125rem",
    fontWeight: 600,
    color: "#201E20",
  };
}

export function hintStyles(): StyleObject {
  return { fontSize: "0.75rem", color: "#766D66" };
}

export function errorStyles(): StyleObject {
  return { fontSize: "0.75rem", color: "#B54242", fontWeight: 600 };
}

export function metricCardStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "elevated",
      elevation: "md",
      padding: "lg",
      ...opts,
    }),
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 160,
  };
}

export function tableStyles(): StyleObject {
  return {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.875rem",
  };
}

export function thStyles(): StyleObject {
  return {
    textAlign: "left",
    padding: "10px 12px",
    borderBottom: "1px solid #E8E4E0",
    color: "#766D66",
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  };
}

export function tdStyles(): StyleObject {
  return {
    padding: "12px",
    borderBottom: "1px solid #F4F2F0",
    color: "#201E20",
  };
}

export function tabsListStyles(): StyleObject {
  return {
    display: "flex",
    gap: 4,
    borderBottom: "1px solid #E8E4E0",
    paddingBottom: 0,
  };
}

export function tabStyles(active: boolean, opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "tab",
      variant: active ? "subtle" : "ghost",
      tone: active ? "primary" : "neutral",
      padding: "8px 14px",
      interactive: true,
      ...opts,
    }),
    borderBottomWidth: active ? 2 : 0,
    borderBottomStyle: "solid",
    borderBottomColor: active ? "var(--fk-focus-ring, #A15E3D)" : "transparent",
    borderRadius: "8px 8px 0 0",
    background: "transparent",
    cursor: "pointer",
  };
}

export function dialogPanelStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "elevated",
      elevation: "xl",
      padding: "lg",
      ...opts,
    }),
    maxWidth: 480,
    width: "calc(100% - 2rem)",
    border: "none",
  };
}

export function breadcrumbStyles(): StyleObject {
  return {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    fontSize: "0.875rem",
  };
}

export function emptyStateStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "dashed",
      padding: "xl",
      ...opts,
    }),
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  };
}

export function timelineItemStyles(): StyleObject {
  return {
    display: "grid",
    gridTemplateColumns: "16px 1fr",
    gap: 12,
    padding: "8px 0",
  };
}

export function statusDotStyles(
  tone: FrameOptions["tone"] = "success",
): StyleObject {
  return {
    ...base({ shape: "circle", variant: "solid", tone, padding: "0" }),
    width: 10,
    height: 10,
    display: "inline-block",
  };
}

export function productCardStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "elevated",
      elevation: "md",
      padding: "md",
      ...opts,
    }),
    display: "flex",
    flexDirection: "column",
    gap: 10,
  };
}

export function moneyStyles(): StyleObject {
  return {
    fontVariantNumeric: "tabular-nums",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  };
}

export function sparkBarStyles(pct: number, tone: FrameOptions["tone"] = "primary"): StyleObject {
  return {
    ...progressTrackStyles(),
    height: 6,
    maxWidth: 72,
    ...{ /* track */ },
    backgroundImage: `linear-gradient(90deg, var(--fk-focus-ring, #A15E3D) ${Math.max(0, Math.min(100, pct))}%, #E8E4E0 0)`,
    border: "none",
    backgroundColor: "#E8E4E0",
    borderRadius: 9999,
  };
}

export function calloutStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      variant: "surface",
      tone: "info",
      padding: "md",
      shape: "notched",
      cut: 10,
      ...opts,
    }),
  };
}

export function codeBlockStyles(): StyleObject {
  return {
    ...base({ variant: "inset", tone: "neutral", padding: "md", shape: "rounded" }),
    fontFamily: '"SF Mono", Menlo, Consolas, monospace',
    fontSize: "0.8125rem",
    overflowX: "auto",
    whiteSpace: "pre",
  };
}

export function logLineStyles(): StyleObject {
  return {
    fontFamily: '"SF Mono", Menlo, Consolas, monospace',
    fontSize: "0.75rem",
    padding: "4px 8px",
    borderLeft: "3px solid #E8E4E0",
  };
}

export function stepperStyles(): StyleObject {
  return {
    display: "flex",
    gap: 8,
    alignItems: "center",
    flexWrap: "wrap",
  };
}

export function stepStyles(state: "done" | "current" | "todo"): StyleObject {
  const tone =
    state === "done" ? "success" : state === "current" ? "primary" : "neutral";
  const variant = state === "todo" ? "outline" : "solid";
  return {
    ...base({
      shape: "circle",
      variant,
      tone,
      padding: "0",
    }),
    width: 28,
    height: 28,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.75rem",
    fontWeight: 700,
  };
}

export function iconButtonStyles(
  opts: FrameOptions & { size?: "sm" | "md" | "lg" } = {},
): StyleObject {
  const dim = opts.size === "sm" ? 28 : opts.size === "lg" ? 40 : 32;
  return {
    ...buttonStyles({
      shape: "rounded",
      variant: "subtle",
      tone: "neutral",
      ...opts,
      padding: "0",
    }),
    width: dim,
    height: dim,
    minWidth: dim,
    padding: 0,
  };
}

export function kbdStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "rounded",
      variant: "outline",
      tone: "neutral",
      padding: "0",
      ...opts,
    }),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 22,
    padding: "2px 6px",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontSize: "0.75rem",
    lineHeight: 1.4,
    boxShadow: "0 1px 0 #E8E4E0",
  };
}

export function spinnerStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "circle",
      variant: "outline",
      tone: "primary",
      padding: "0",
      ...opts,
    }),
    width: 20,
    height: 20,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "currentColor",
    borderTopColor: "transparent",
    animation: "fk-spin 0.7s linear infinite",
  };
}

export function switchTrackStyles(
  on: boolean,
  opts: FrameOptions = {},
): StyleObject {
  return {
    ...base({
      shape: "pill",
      variant: "solid",
      tone: on ? "primary" : "neutral",
      padding: "0",
      interactive: true,
      ...opts,
    }),
    width: 40,
    height: 22,
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    opacity: on ? 1 : 0.55,
  };
}

export function switchThumbStyles(on: boolean): StyleObject {
  return {
    position: "absolute",
    top: 3,
    left: on ? 20 : 3,
    width: 16,
    height: 16,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    boxShadow: "0 1px 2px rgba(15,23,42,0.2)",
    transition: "left 120ms ease",
  };
}

export function textAreaStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...inputStyles(opts),
    minHeight: 96,
    resize: "vertical",
    lineHeight: 1.45,
  };
}

export function selectStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...inputStyles(opts),
    appearance: "none",
    backgroundImage:
      "linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%)",
    backgroundPosition: "calc(100% - 14px) 55%, calc(100% - 10px) 55%",
    backgroundSize: "4px 4px, 4px 4px",
    backgroundRepeat: "no-repeat",
    paddingRight: 28,
  };
}

export function drawerPanelStyles(
  side: "left" | "right" = "right",
  opts: FrameOptions = {},
): StyleObject {
  return {
    ...dialogPanelStyles(opts),
    position: "fixed",
    top: 0,
    bottom: 0,
    [side]: 0,
    width: "min(360px, 92vw)",
    maxWidth: "100%",
    borderRadius: 0,
    height: "100%",
    zIndex: 40,
  };
}

export function popoverPanelStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({
      shape: "rounded",
      variant: "surface",
      tone: "neutral",
      elevation: "md",
      padding: "md",
      ...opts,
    }),
    position: "absolute",
    zIndex: 30,
    minWidth: 180,
    maxWidth: 320,
  };
}
