import type { KeyEventLike, OpenChangeDetails } from "./types.js";

export interface DialogOptions {
  open: boolean;
  onOpenChange?: (details: OpenChangeDetails) => void;
  titleId: string;
  describedById?: string;
  contentId?: string;
}

/**
 * Prop bags for a modal dialog.
 *
 * Focus trap notes (not implemented here): on open, move focus to the first
 * focusable element in content (or content itself, tabIndex=-1); keep Tab
 * cycling inside; on close restore focus to the trigger. Native <dialog>
 * opened with showModal() does this for free; otherwise use a focus-trap lib
 * or Ark's Dialog.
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
