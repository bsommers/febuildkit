import type { KeyEventLike } from "./types.js";

export interface ComboboxItem {
  id: string;
  label?: string;
  disabled?: boolean;
}

export interface ComboboxOptions {
  open: boolean;
  inputValue: string;
  highlightedId?: string;
  idBase?: string;
  /** Optional items list enabling ArrowUp/ArrowDown/Home/End/Enter navigation. */
  items?: ComboboxItem[];
  onInputChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  onHighlightChange?: (id: string | undefined) => void;
  onSelect?: (id: string) => void;
}

function moveHighlight(
  items: ComboboxItem[],
  currentId: string | undefined,
  delta: 1 | -1,
): string | undefined {
  const enabled = items.filter((i) => !i.disabled);
  if (enabled.length === 0) return undefined;
  if (!currentId) {
    return delta === 1 ? enabled[0].id : enabled[enabled.length - 1].id;
  }
  const idx = enabled.findIndex((i) => i.id === currentId);
  if (idx < 0) {
    return delta === 1 ? enabled[0].id : enabled[enabled.length - 1].id;
  }
  return enabled[(idx + delta + enabled.length) % enabled.length].id;
}

/**
 * Headless combobox prop bags with keyboard navigation
 * (ArrowDown, ArrowUp, Home, End, Enter, Escape).
 */
export function getComboboxProps(o: ComboboxOptions) {
  const base = o.idBase ?? "combobox";
  const listboxId = `${base}-listbox`;
  const items = o.items ?? [];

  return {
    input: {
      id: `${base}-input`,
      role: "combobox" as const,
      value: o.inputValue,
      autoComplete: "off",
      "aria-autocomplete": "list" as const,
      "aria-expanded": o.open,
      "aria-controls": listboxId,
      "aria-activedescendant": o.open ? o.highlightedId : undefined,
      onChange: (e: { target: { value: string } }) => {
        o.onInputChange?.(e.target.value);
        o.onOpenChange?.(true);
      },
      onKeyDown: (e: KeyEventLike) => {
        if (e.key === "Escape") {
          e.preventDefault?.();
          o.onOpenChange?.(false);
          return;
        }
        if (items.length === 0) return;

        if (e.key === "ArrowDown") {
          e.preventDefault?.();
          if (!o.open) o.onOpenChange?.(true);
          o.onHighlightChange?.(moveHighlight(items, o.highlightedId, 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault?.();
          if (!o.open) o.onOpenChange?.(true);
          o.onHighlightChange?.(moveHighlight(items, o.highlightedId, -1));
        } else if (e.key === "Home" && o.open) {
          e.preventDefault?.();
          const first = items.find((i) => !i.disabled);
          o.onHighlightChange?.(first?.id);
        } else if (e.key === "End" && o.open) {
          e.preventDefault?.();
          const enabled = items.filter((i) => !i.disabled);
          o.onHighlightChange?.(enabled[enabled.length - 1]?.id);
        } else if (e.key === "Enter" && o.open && o.highlightedId) {
          const item = items.find((i) => i.id === o.highlightedId);
          if (item && !item.disabled) {
            e.preventDefault?.();
            o.onSelect?.(item.id);
            o.onOpenChange?.(false);
          }
        }
      },
    },
    listbox: { id: listboxId, role: "listbox" as const, hidden: !o.open },
    getOption: (id: string, selected = false) => {
      const item = items.find((i) => i.id === id);
      const disabled = Boolean(item?.disabled);
      return {
        id,
        role: "option" as const,
        "aria-selected": selected,
        "aria-disabled": disabled || undefined,
        "data-highlighted": o.highlightedId === id ? "" : undefined,
        onClick: () => {
          if (!disabled) {
            o.onSelect?.(id);
            o.onOpenChange?.(false);
          }
        },
        onMouseMove: () => {
          if (!disabled && o.highlightedId !== id) {
            o.onHighlightChange?.(id);
          }
        },
      };
    },
  };
}
