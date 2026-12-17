/**
 * Theme bridge toward [lumagrid](https://github.com/bsommers/lumagrid).
 *
 * framekit owns UI surfaces; lumagrid owns chart plugins / transforms.
 * This module maps FramekitTheme → a plain theme bag lumagrid (or a thin
 * wrapper) can consume — no lumagrid runtime dependency.
 */
import type { FrameColors } from "../core/types.js";
import type { FramekitTheme } from "../core/themes.js";

/** Minimal lumagrid-shaped theme (stable subset; extend as lumagrid freezes 1.0). */
export interface LumagridThemeBridge {
  name: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  primary: string;
  success: string;
  warning: string;
  danger: string;
  fonts: { sans: string; mono: string };
  /** Full tone map for chart series / categorical scales. */
  tones: Record<string, FrameColors>;
}

export function framekitThemeToLumagrid(theme: FramekitTheme): LumagridThemeBridge {
  const primary = theme.tones.primary ?? theme.tones.neutral;
  return {
    name: theme.name,
    background: theme.canvas,
    surface: theme.panel,
    text: theme.ink,
    mutedText: theme.mutedText,
    border: primary.border,
    primary: primary.solid,
    success: (theme.tones.success ?? primary).solid,
    warning: (theme.tones.warning ?? primary).solid,
    danger: (theme.tones.danger ?? primary).solid,
    fonts: { ...theme.fonts },
    tones: { ...theme.tones },
  };
}

/** Documented peer install for consumers who want charts on the same tokens. */
export const LUMAGRID_PEER = {
  package: "lumagrid",
  repository: "https://github.com/bsommers/lumagrid",
  note: "Optional. Use framekitThemeToLumagrid + ThemeProvider; keep ChartPlugin in lumagrid.",
} as const;
