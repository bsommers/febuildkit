export interface ComboboxOptions {
  open: boolean;
  inputValue: string;
  highlightedId?: string;
  idBase?: string;
  onInputChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
}

/** Minimal combobox bags; keyboard navigation is a stub (Escape closes). */
export function getComboboxProps(o: ComboboxOptions) {
  const base = o.idBase ?? "combobox";
  const listboxId = `${base}-listbox`;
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
      onKeyDown: (e: { key: string }) => {
        if (e.key === "Escape") o.onOpenChange?.(false);
        // TODO: ArrowUp/ArrowDown/Enter highlight management.
      },
    },
    listbox: { id: listboxId, role: "listbox" as const, hidden: !o.open },
    getOption: (id: string, selected = false) => ({
      id,
      role: "option" as const,
      "aria-selected": selected,
      "data-highlighted": o.highlightedId === id ? "" : undefined,
    }),
  };
}
