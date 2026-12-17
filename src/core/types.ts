/** Flat CSS-in-JS object: camelCase props + custom properties. */
export type StyleObject = Record<string, string | number | undefined>;

/** CSS length; bare numbers mean px. */
export type CssLength = string | number;

/** Nine colour slots every tone provides. */
export interface FrameColors {
  solid: string;
  contrast: string;
  fg: string;
  subtle: string;
  muted: string;
  border: string;
  accent: string;
  surface: string;
  ink: string;
}
