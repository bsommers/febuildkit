const STRUCTURAL = /[;{}<>\\\n\r\f]|\/\*/;
const RESOURCE =
  /\burl\s*\(|\bimage-set\s*\(|\bimage\s*\(|\bexpression\s*\(|@import|javascript:/i;
const QUOTES = /["'`]/

export function isSafeCssValue(v: unknown): v is string {
  if (typeof v !== "string") return false;
  return !STRUCTURAL.test(v) && !RESOURCE.test(v) && !QUOTES.test(v);
}

export function assertSafeCssValue(v: unknown, name: string): string {
  if (typeof v !== "string") {
    throw new TypeError(`[framekit] Unsafe CSS value for "${name}": ${String(v)}`);
  }
  if (!isSafeCssValue(v)) {
    throw new TypeError(
      `[framekit] Unsafe CSS value for "${name}": ${String(v).slice(0, 80)}`,
    );
  }
  return v;
}

export function hasOwn(obj: object, key: PropertyKey): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export function stripUndefined<T extends Record<string, unknown>>(
  obj: T,
): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as Partial<T>;
}

export function toLength(v: string | number, name = "length"): string {
  if (typeof v === "number") {
    if (!Number.isFinite(v)) {
      throw new TypeError(`[framekit] Unsafe CSS value for "${name}": ${v}`);
    }
    return v === 0 ? "0px" : `${v}px`;
  }
  return assertSafeCssValue(v, name);
}
