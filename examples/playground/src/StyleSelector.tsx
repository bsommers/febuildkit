import { themeNames, type ThemeName } from "framekit/react";

type Option<T extends string> = {
  id: T;
  label: string;
  hint?: string;
};

type StyleSelectorProps<T extends string> = {
  label: string;
  value: T;
  options: readonly Option<T>[] | readonly T[];
  onChange: (id: T) => void;
  "aria-label"?: string;
};

function toOptions<T extends string>(
  options: readonly Option<T>[] | readonly T[],
): Option<T>[] {
  return options.map((o) =>
    typeof o === "string" ? { id: o, label: `// ${o.toUpperCase()}` } : o,
  );
}

/** bilism.org-style HUD tab bar for picking one of N styles. */
export function StyleSelector<T extends string>({
  label,
  value,
  options,
  onChange,
  "aria-label": ariaLabel,
}: StyleSelectorProps<T>) {
  const opts = toOptions(options);
  return (
    <div
      className="style-selector"
      role="group"
      aria-label={ariaLabel ?? label}
      data-style-selector=""
    >
      <span className="style-selector-label">{label}</span>
      {opts.map((opt) => {
        const on = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            className={on ? "style-tab active" : "style-tab"}
            aria-pressed={on}
            title={opt.hint ?? opt.label}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** Skin ids match `themes` keys in framekit core. */
export const SITE_SKINS: readonly Option<ThemeName>[] = [
  { id: "grid", label: "// GRID", hint: "TRON cyan / pink" },
  { id: "neon", label: "// NEON", hint: "Pages cyan HUD" },
  { id: "gis", label: "// GIS", hint: "warm light terracotta" },
  { id: "terminal", label: "// 3270", hint: "amber phosphor" },
  { id: "harbor", label: "// HARBOR", hint: "navy / seafoam" },
  { id: "ember", label: "// EMBER", hint: "charcoal / copper" },
  { id: "glacier", label: "// GLACIER", hint: "ice / steel blue" },
  { id: "meadow", label: "// MEADOW", hint: "sage / moss" },
  { id: "volt", label: "// VOLT", hint: "electric lime" },
];

export type SiteSkin = ThemeName;

const SKIN_KEY = "framekit-site-skin";

const LIGHT = new Set<ThemeName>(["gis", "glacier", "meadow"]);

export function isLightSkin(id: ThemeName): boolean {
  return LIGHT.has(id);
}

export function readStoredSkin(): ThemeName {
  try {
    const v = localStorage.getItem(SKIN_KEY);
    if (v && themeNames.includes(v as ThemeName)) return v as ThemeName;
  } catch {
    /* private mode */
  }
  return "grid";
}

export function persistSkin(id: ThemeName) {
  try {
    localStorage.setItem(SKIN_KEY, id);
  } catch {
    /* ignore */
  }
}
