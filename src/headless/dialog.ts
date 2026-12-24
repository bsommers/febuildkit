import type { KeyEventLike, OpenChangeDetails } from "./types.js";

export interface DialogOptions {
  open: boolean;
  onOpenChange?: (details: OpenChangeDetails) => void;
  titleId: string;
  describedById?: string;
  contentId?: string;
}

/**
 * Compute the next focus index when cycling Tab inside a dialog container.
 * Returns null if the key is not Tab or focus does not need to wrap.
 */
export function getFocusTrapIndex(
  event: KeyEventLike,
  currentIndex: number,
  count: number,
): number | null {
  if (event.key !== "Tab" || count <= 0) return null;
  if (event.shiftKey) {
    return currentIndex <= 0 ? count - 1 : null;
  }
  return currentIndex >= count - 1 ? 0 : null;
}

/**
 * Prop bags for a modal dialog.
 *
 * Focus trap: native `<dialog>.showModal()` handles focus trap and restore
 * automatically. For custom overlays, use `getFocusTrapIndex` on Tab keydown
 * or adopt `@ark-ui/*`.
 */
export function getDialogProps(o: DialogOptions) {
  const contentId = o.contentId ?? `${o.titleId}-content`;
  const change = (open: boolean, reason: OpenChangeDetails["reason"]) =>
    o.onOpenChange?.({ open, reason });
  return {
    trigger: {
      type: "button" as const,
      "aria-haspopup": "dialog" as const,
      "aria-expanded": o.open,
      "aria-controls": contentId,
      "data-state": o.open ? "open" : "closed",
      onClick: () => change(!o.open, "trigger"),
    },
    backdrop: {
      "data-state": o.open ? "open" : "closed",
      hidden: !o.open,
      onClick: () => change(false, "backdrop"),
    },
    content: {
      id: contentId,
      role: "dialog" as const,
      "aria-modal": true as const,
      "aria-labelledby": o.titleId,
      "aria-describedby": o.describedById,
      "data-state": o.open ? "open" : "closed",
      tabIndex: -1,
      onKeyDown: (e: KeyEventLike) => {
        if (e.key === "Escape" && o.open) {
          e.preventDefault?.();
          change(false, "escape");
        }
      },
    },
    title: { id: o.titleId },
    closeButton: {
      type: "button" as const,
      "aria-label": "Close",
      onClick: () => change(false, "close-button"),
    },
  };
}
