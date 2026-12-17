import type { FrameOptions, StyleObject } from "../core/index.js";

export type WidgetTone = FrameOptions["tone"];

export interface WidgetStyleOpts {
  tone?: WidgetTone;
  disabled?: boolean;
}

export type WidgetStyles = StyleObject;
