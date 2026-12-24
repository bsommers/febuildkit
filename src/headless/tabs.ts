import type { KeyEventLike } from "./types.js";

export interface TabItem {
  id: string;
  label?: string;
  disabled?: boolean;
}

export interface TabsOptions {
  value: string;
  onValueChange?: (value: string) => void;
  items: TabItem[];
  /** Prefix for generated ids; defaults to "tabs". */
  idBase?: string;
  /** Layout orientation; controls ArrowLeft/Right vs ArrowUp/Down roving. */
  orientation?: "horizontal" | "vertical";
  /** Automatic activates on arrow focus; manual only moves focus. */
  activationMode?: "automatic" | "manual";
  /** Optional callback to move DOM focus to a tab id during roving navigation. */
  onFocusTab?: (id: string) => void;
}

function nextEnabledIndex(
  items: TabItem[],
  startIndex: number,
  delta: 1 | -1,
): number {
  const len = items.length;
  if (len === 0) return -1;
  for (let step = 1; step <= len; step++) {
    const idx = (startIndex + delta * step + len) % len;
    if (!items[idx]?.disabled) return idx;
  }
  return -1;
}

function boundaryEnabledIndex(items: TabItem[], fromEnd: boolean): number {
  if (!fromEnd) return items.findIndex((i) => !i.disabled);
  for (let i = items.length - 1; i >= 0; i--) {
    if (!items[i]?.disabled) return i;
  }
  return -1;
}

export function getTabsProps(o: TabsOptions) {
  const base = o.idBase ?? "tabs";
  const orientation = o.orientation ?? "horizontal";
  const activationMode = o.activationMode ?? "automatic";
  const tabId = (id: string) => `${base}-tab-${id}`;
  const panelId = (id: string) => `${base}-panel-${id}`;
  const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
  const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";

  const moveFocus = (targetId: string) => {
    o.onFocusTab?.(targetId);
    if (activationMode === "automatic") {
      o.onValueChange?.(targetId);
    }
  };

  return {
    tablist: {
      role: "tablist" as const,
      "aria-orientation": orientation,
    },
    getTab: (id: string) => {
      const idx = o.items.findIndex((i) => i.id === id);
      const item = idx >= 0 ? o.items[idx] : undefined;
      const selected = o.value === id;
      return {
        id: tabId(id),
        role: "tab" as const,
        type: "button" as const,
        "aria-selected": selected,
        "aria-controls": panelId(id),
        "aria-disabled": item?.disabled || undefined,
        disabled: item?.disabled,
        tabIndex: selected ? 0 : -1,
        "data-state": selected ? "active" : "inactive",
        onClick: () => {
          if (!item?.disabled) o.onValueChange?.(id);
        },
        onKeyDown: (e: KeyEventLike) => {
          if (item?.disabled || idx < 0) return;
          let targetIdx = -1;
          if (e.key === nextKey) {
            targetIdx = nextEnabledIndex(o.items, idx, 1);
          } else if (e.key === prevKey) {
            targetIdx = nextEnabledIndex(o.items, idx, -1);
          } else if (e.key === "Home") {
            targetIdx = boundaryEnabledIndex(o.items, false);
          } else if (e.key === "End") {
            targetIdx = boundaryEnabledIndex(o.items, true);
          } else {
            return;
          }
          if (targetIdx >= 0) {
            e.preventDefault?.();
            moveFocus(o.items[targetIdx].id);
          }
        },
      };
    },
    getTabPanel: (id: string) => ({
      id: panelId(id),
      role: "tabpanel" as const,
      "aria-labelledby": tabId(id),
      hidden: o.value !== id,
      tabIndex: 0,
    }),
  };
}
