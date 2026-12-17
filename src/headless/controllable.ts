import type { ControllableOptions, ControllableState } from "./types.js";

/**
 * Framework-agnostic controllable state. In React, rebuild per render from
 * `useState` (see `useControllableState` in src/react/useHeadless.ts).
 */
export function createControllableState<T>(
  opts: ControllableOptions<T> & { fallback: T },
): ControllableState<T> {
  const isControlled = opts.value !== undefined;
  let internal = opts.defaultValue !== undefined ? opts.defaultValue : opts.fallback;
  return {
    isControlled,
    get: () => (isControlled ? (opts.value as T) : internal),
    set(next) {
      const prev = isControlled ? (opts.value as T) : internal;
      if (Object.is(prev, next)) return;
      if (!isControlled) internal = next;
      opts.onChange?.(next);
    },
  };
}
