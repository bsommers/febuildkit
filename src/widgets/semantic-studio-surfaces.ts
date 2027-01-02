import { frameStyles, type FrameOptions, type StyleObject } from '../core/index.js';

export interface TelemetryRibbonOptions extends FrameOptions {
  /** Minimum column width in px for responsive KPI tiles. */
  minTileWidth?: number;
}

/**
 * Responsive KPI telemetry ribbon for chunker diagnostics
 * (chunk count, avg tokens, valley splits, parity hash).
 */
export function telemetryRibbon(opts: TelemetryRibbonOptions = {}): StyleObject {
  const { minTileWidth = 108, ...frameOpts } = opts;
  return {
    ...frameStyles({
      shape: 'rounded',
      variant: 'elevated',
      tone: 'neutral',
      elevation: 'xs',
      padding: 'sm',
      ...frameOpts,
    }),
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fit, minmax(${minTileWidth}px, 1fr))`,
    gap: '10px',
    background: 'var(--mm-surface, #221914)',
    border: '1px solid var(--mm-border, #463529)',
    color: 'var(--mm-ink, #f7eee4)',
    fontVariantNumeric: 'tabular-nums',
  };
}

export interface ChunkSurfaceCardOptions extends FrameOptions {
  /** Highlight card as a semantic split boundary or active selection. */
  active?: boolean;
  /** Compact density for dense list inspection. */
  compact?: boolean;
}

/**
 * Semantic chunk preview card with crisp header rail, byte-offset metadata
 * footer, and accent ring on active selection.
 */
export function chunkSurfaceCard(opts: ChunkSurfaceCardOptions = {}): StyleObject {
  const { active = false, compact = false, ...frameOpts } = opts;
  return {
    ...frameStyles({
      shape: 'rounded',
      variant: active ? 'subtle' : 'outline',
      tone: active ? 'primary' : 'neutral',
      elevation: active ? 'sm' : 'none',
      padding: compact ? 'sm' : 'md',
      interactive: true,
      ...frameOpts,
    }),
    display: 'flex',
    flexDirection: 'column',
    gap: compact ? '6px' : '10px',
    background: active
      ? 'var(--mm-elevated, #2c2019)'
      : 'var(--mm-surface, #221914)',
    border: active
      ? '1.5px solid var(--mm-accent, #f28c28)'
      : '1px solid var(--mm-border, #463529)',
    color: 'var(--mm-ink, #f7eee4)',
    lineHeight: 1.5,
  };
}

export type BoundaryPillKind = 'valley' | 'token-cap' | 'heading' | 'graphic';

export interface BoundaryPillOptions extends FrameOptions {
  kind?: BoundaryPillKind;
}

const PILL_TONE: Record<BoundaryPillKind, FrameOptions['tone']> = {
  valley: 'danger',
  'token-cap': 'warning',
  heading: 'info',
  graphic: 'success',
};

/**
 * Compact status pill identifying why a chunk boundary was emitted.
 */
export function boundaryPill(opts: BoundaryPillOptions = {}): StyleObject {
  const { kind = 'valley', ...frameOpts } = opts;
  return {
    ...frameStyles({
      shape: 'pill',
      variant: 'subtle',
      tone: PILL_TONE[kind],
      padding: '2px 10px',
      ...frameOpts,
    }),
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  };
}

export interface TopLayerLightboxOptions extends FrameOptions {
  maxWidth?: string;
}

/**
 * StyleObject surface for a native `<dialog>` top-layer inspection lightbox.
 * Pair with {@link topLayerLightboxCss} for `dialog:modal`, `dialog::backdrop`,
 * `@starting-style`, `overlay`, `transition-behavior: allow-discrete`, and
 * `prefers-reduced-motion`.
 *
 * IMPORTANT: Do NOT set `display` unconditionally on `<dialog>` — keep it
 * scoped to `dialog[open]` in CSS so closed state stays hidden.
 */
export function topLayerLightboxDialog(
  opts: TopLayerLightboxOptions = {},
): StyleObject {
  const { maxWidth = '640px', ...frameOpts } = opts;
  return {
    ...frameStyles({
      shape: 'rounded',
      variant: 'elevated',
      tone: 'neutral',
      elevation: 'lg',
      padding: 'lg',
      ...frameOpts,
    }),
    width: `min(92vw, ${maxWidth})`,
    maxHeight: '86vh',
    overflow: 'auto',
    background: 'var(--mm-elevated, #2c2019)',
    border: '1px solid var(--mm-border, #463529)',
    color: 'var(--mm-ink, #f7eee4)',
    overscrollBehavior: 'contain',
  };
}

/**
 * Modern Web Guidance stylesheet for native `<dialog>` top-layer lightboxes:
 * - `dialog:modal` and `dialog::backdrop` scroll containment
 * - `@starting-style` entry transitions
 * - `overlay` + separate `transition-behavior: allow-discrete`
 * - `prefers-reduced-motion` gating for spatial scale and shorter fade
 * - `[data-closing]` selector hook for Firefox / Safari exit fallback
 */
export const topLayerLightboxCss = `/* MANDATORY: stop scroll chaining without locking html/body */
dialog.fkt-lightbox:modal {
  overscroll-behavior: contain;
}
dialog.fkt-lightbox::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background-color: rgba(0, 0, 0, 0);
  transition-property: background-color, display, overlay;
  transition-duration: 0.28s;
  transition-timing-function: ease-out;
  /* Separate declaration so shorthand never resets or breaks older parsers */
  transition-behavior: allow-discrete;
}

dialog.fkt-lightbox {
  opacity: 0;
  transition-property: opacity, transform, display, overlay;
  transition-duration: 0.28s;
  transition-timing-function: ease-out;
  transition-behavior: allow-discrete;

  @media (prefers-reduced-motion: no-preference) {
    transform: scale(0.94);
  }
}

dialog.fkt-lightbox:is([open]):where(:not([data-closing])) {
  display: flex;
  flex-direction: column;
  gap: 12px;
  opacity: 1;

  @starting-style {
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    transform: scale(1);

    @starting-style {
      transform: scale(0.94);
    }
  }

  &::backdrop {
    background-color: rgba(19, 14, 10, 0.62);

    @starting-style {
      background-color: rgba(0, 0, 0, 0);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  dialog.fkt-lightbox,
  dialog.fkt-lightbox::backdrop {
    transition-duration: 0.1s;
  }
}
`;
