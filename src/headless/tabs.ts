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
}

export function getTabsProps(o: TabsOptions) {
  const base = o.idBase ?? "tabs";
  const tabId = (id: string) => `${base}-tab-${id}`;
  const panelId = (id: string) => `${base}-panel-${id}`;
  return {
    tablist: { role: "tablist" as const, "aria-orientation": "horizontal" as const },
    getTab: (id: string) => {
      const item = o.items.find((i) => i.id === id);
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
