/**
 * Style bridge toward [TanStack Table](https://tanstack.com/table).
 *
 * framekit owns surface & table chrome (`StyleObject`); TanStack Table owns
 * headless sorting, filtering, pagination, and virtualization state.
 * Zero runtime dependency on `@tanstack/react-table` or `@tanstack/table-core`.
 */
import type { FramekitTheme } from "../core/themes.js";
import type { StyleObject } from "../core/types.js";
import { tableStyles, tdStyles, thStyles } from "../widgets/styles.js";

export interface TanstackTableStyleBridge {
  table: StyleObject;
  thead: StyleObject;
  th: StyleObject;
  tbody: StyleObject;
  tr: StyleObject;
  td: StyleObject;
  empty: StyleObject;
  headerButton: StyleObject;
  sortIndicator: StyleObject;
}

/**
 * Returns theme-aware `StyleObject` bags for rendering a TanStack Table
 * instance across React, Vue, Solid, or vanilla DOM.
 */
export function framekitTableStyles(theme?: FramekitTheme): TanstackTableStyleBridge {
  const neutral = theme?.tones.neutral;
  const borderColor = neutral?.border ?? "#cbd5e1";
  const surface = theme?.panel ?? "#FFFFFF";
  const ink = theme?.ink ?? "#201E20";
  const mutedText = theme?.mutedText ?? "#64748b";
  const subtle = neutral?.subtle ?? "#f8fafc";

  return {
    table: {
      ...tableStyles(),
      backgroundColor: surface,
      color: ink,
      borderColor,
    },
    thead: {
      backgroundColor: subtle,
    },
    th: {
      ...thStyles(),
      color: mutedText,
      borderBottomColor: borderColor,
    },
    tbody: {
      backgroundColor: surface,
    },
    tr: {
      borderBottomWidth: "1px",
      borderBottomStyle: "solid",
      borderBottomColor: borderColor,
    },
    td: {
      ...tdStyles(),
      color: ink,
      borderBottomColor: borderColor,
    },
    empty: {
      padding: "24px 16px",
      textAlign: "center",
      color: mutedText,
      fontSize: "0.875rem",
    },
    headerButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      background: "transparent",
      border: 0,
      padding: 0,
      font: "inherit",
      color: "inherit",
      cursor: "pointer",
    },
    sortIndicator: {
      fontSize: "0.75em",
      opacity: 0.75,
    },
  };
}

/** Documented peer install for headless data grids styled with framekit. */
export const TANSTACK_TABLE_PEER = {
  package: "@tanstack/react-table",
  corePackage: "@tanstack/table-core",
  repository: "https://github.com/TanStack/table",
  note: "Optional. Pair TanStack Table state/row models with framekitTableStyles().",
} as const;
