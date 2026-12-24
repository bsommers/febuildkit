import { useCallback, useId, useMemo, useRef, useState } from "react";
import {
  getComboboxProps,
  getDialogProps,
  getTabsProps,
  type ComboboxItem,
  type ControllableOptions,
  type OpenChangeDetails,
  type TabItem,
} from "../headless/index.js";

/** React hook: controlled when `value` given, otherwise internal state. */
export function useControllableState<T>(
  opts: ControllableOptions<T> & { fallback: T },
): [T, (next: T) => void] {
  const [internal, setInternal] = useState<T>(
    opts.defaultValue !== undefined ? opts.defaultValue : opts.fallback,
  );
  const isControlled = opts.value !== undefined;
  const current = isControlled ? (opts.value as T) : internal;
  const ref = useRef({ current, isControlled, onChange: opts.onChange });
  ref.current = { current, isControlled, onChange: opts.onChange };
  const set = useCallback((next: T) => {
    const r = ref.current;
    if (Object.is(r.current, next)) return;
    if (!r.isControlled) setInternal(next);
    r.onChange?.(next);
  }, []);
  return [current, set];
}

export function useDialog(o: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: OpenChangeDetails) => void;
  describedById?: string;
}) {
  const titleId = useId();
  const [open, setOpen] = useControllableState<boolean>({
    value: o.open,
    defaultValue: o.defaultOpen,
    fallback: false,
  });
  const { onOpenChange } = o;
  const props = getDialogProps({
    open,
    titleId,
    describedById: o.describedById,
    onOpenChange: (d) => {
      setOpen(d.open);
      onOpenChange?.(d);
    },
  });
  return { open, setOpen, titleId, ...props };
}

export function useTabs(o: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: TabItem[];
  orientation?: "horizontal" | "vertical";
  activationMode?: "automatic" | "manual";
  onFocusTab?: (id: string) => void;
}) {
  const idBase = useId();
  const [value, setValue] = useControllableState<string>({
    value: o.value,
    defaultValue: o.defaultValue,
    onChange: o.onValueChange,
    fallback: o.items[0]?.id ?? "",
  });
  return useMemo(
    () => ({
      value,
      setValue,
      ...getTabsProps({
        value,
        onValueChange: setValue,
        items: o.items,
        idBase,
        orientation: o.orientation,
        activationMode: o.activationMode,
        onFocusTab: o.onFocusTab,
      }),
    }),
    [value, setValue, o.items, idBase, o.orientation, o.activationMode, o.onFocusTab],
  );
}

export function useCombobox(o: {
  items: ComboboxItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputChange?: (value: string) => void;
  onSelect?: (id: string) => void;
}) {
  const idBase = useId();
  const [open, setOpen] = useControllableState<boolean>({
    value: o.open,
    defaultValue: o.defaultOpen,
    onChange: o.onOpenChange,
    fallback: false,
  });
  const [inputValue, setInputValue] = useControllableState<string>({
    value: o.inputValue,
    defaultValue: o.defaultInputValue,
    onChange: o.onInputChange,
    fallback: "",
  });
  const [highlightedId, setHighlightedId] = useState<string | undefined>(undefined);
  const props = useMemo(
    () =>
      getComboboxProps({
        open,
        inputValue,
        highlightedId,
        idBase,
        items: o.items,
        onInputChange: setInputValue,
        onOpenChange: setOpen,
        onHighlightChange: setHighlightedId,
        onSelect: o.onSelect,
      }),
    [open, inputValue, highlightedId, idBase, o.items, setInputValue, setOpen, o.onSelect],
  );
  return { open, setOpen, inputValue, setInputValue, highlightedId, setHighlightedId, ...props };
}
