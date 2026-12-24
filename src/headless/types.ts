/** Shared headless types (Zag/Ark-inspired, zero runtime deps). */
export interface OpenChangeDetails {
  open: boolean;
  reason?: "escape" | "trigger" | "close-button" | "backdrop" | "programmatic";
}

export interface ControllableState<T> {
  /** Current value (controlled value wins over internal). */
  get(): T;
  /** Request a change; calls onChange when value differs. */
  set(next: T): void;
  readonly isControlled: boolean;
}

export interface ControllableOptions<T> {
  value?: T;
  defaultValue?: T;
  onChange?: (next: T) => void;
}

/** Minimal keyboard event shape so props work with React and DOM alike. */
export interface KeyEventLike {
  key: string;
  shiftKey?: boolean;
  preventDefault?: () => void;
}
