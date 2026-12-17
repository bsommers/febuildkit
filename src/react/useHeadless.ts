import { useCallback, useId, useMemo, useRef, useState } from "react";
import {
  getDialogProps,
  getTabsProps,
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
}) {
  const idBase = useId();
  const [value, setValue] = useControllableState<string>({
    value: o.value,
    defaultValue: o.defaultValue,
    onChange: o.onValueChange,
    fallback: o.items[0]?.id ?? "",
  });
  return useMemo(
    () => ({ value, setValue, ...getTabsProps({ value, onValueChange: setValue, items: o.items, idBase }) }),
    [value, setValue, o.items, idBase],
  );
}
