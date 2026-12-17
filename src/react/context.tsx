import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  themeCssVars,
  tones as builtInTones,
  type FrameOptions,
  type FramekitTheme,
  type TonePalette,
} from "../core/index.js";

export interface FramekitContextValue {
  defaults: FrameOptions;
  tones: TonePalette;
  theme?: FramekitTheme;
}

const defaultValue: FramekitContextValue = {
  defaults: {},
  tones: builtInTones,
};

const FramekitContext = createContext<FramekitContextValue>(defaultValue);

function shallowEqual(
  a: Record<string, unknown> | undefined,
  b: Record<string, unknown> | undefined,
  depth: number,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const ak = Object.keys(a);
  const bk = Object.keys(b);
  if (ak.length !== bk.length) return false;
  for (const k of ak) {
    const av = a[k];
    const bv = b[k];
    if (depth > 1 && av && bv && typeof av === "object" && typeof bv === "object") {
      if (!shallowEqual(av as Record<string, unknown>, bv as Record<string, unknown>, depth - 1)) {
        return false;
      }
    } else if (av !== bv) {
      return false;
    }
  }
  return true;
}

function useStable<T extends Record<string, unknown> | undefined>(
  value: T,
  depth: number,
): T {
  const ref = useRef(value);
  if (!shallowEqual(ref.current as Record<string, unknown> | undefined, value as Record<string, unknown> | undefined, depth)) {
    ref.current = value;
  }
  return ref.current;
}

export function FramekitProvider({
  theme,
  defaults,
  tones,
  children,
}: {
  theme?: FramekitTheme;
  defaults?: FrameOptions;
  tones?: TonePalette;
  children: ReactNode;
}) {
  const parent = useContext(FramekitContext);
  const stableDefaults = useStable(
    defaults as Record<string, unknown> | undefined,
    1,
  ) as FrameOptions | undefined;
  const stableTones = useStable(
    tones as Record<string, unknown> | undefined,
    2,
  ) as TonePalette | undefined;

  const value = useMemo<FramekitContextValue>(() => {
    return {
      defaults: {
        ...parent.defaults,
        ...theme?.defaults,
        ...stableDefaults,
      },
      tones: {
        ...parent.tones,
        ...theme?.tones,
        ...stableTones,
      },
      theme: theme ?? parent.theme,
    };
  }, [parent, theme, stableDefaults, stableTones]);

  return (
    <FramekitContext.Provider value={value}>{children}</FramekitContext.Provider>
  );
}

export function useFramekit(): FramekitContextValue {
  return useContext(FramekitContext);
}

export function ThemeRoot({
  theme,
  style,
  className,
  children,
}: {
  theme: FramekitTheme;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
}) {
  const vars = themeCssVars(theme) as CSSProperties;
  return (
    <FramekitProvider theme={theme}>
      <div
        className={["fk-theme", `fk-theme-${theme.name}`, className]
          .filter(Boolean)
          .join(" ")}
        style={{
          ...vars,
          backgroundColor: theme.canvas,
          color: theme.ink,
          fontFamily: theme.fonts.sans,
          ...style,
        }}
      >
        {children}
      </div>
    </FramekitProvider>
  );
}

export function ConfidentialityBanner({
  theme: themeProp,
  style,
}: {
  theme?: FramekitTheme;
  style?: CSSProperties;
}) {
  const ctx = useFramekit();
  const theme = themeProp ?? ctx.theme;
  const text = theme?.confidentialityText;
  if (!text) return null;
  return (
    <div
      role="note"
      className="fk-confidentiality"
      style={{
        backgroundColor: theme!.ink,
        color: "#FFFFFF",
        fontFamily: theme!.fonts.sans,
        fontSize: "0.8125rem",
        letterSpacing: "0.02em",
        padding: "8px 16px",
        textAlign: "center",
        ...style,
      }}
    >
      {text}
    </div>
  );
}
