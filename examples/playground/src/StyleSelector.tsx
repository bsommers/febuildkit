import { isLightTheme, themeNames, themeSkins, type ThemeName } from "@bsommers/framekit/react";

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
  /** Show a theme colour swatch in each tab (theme picker only). */
  swatch?: boolean;
  "aria-label"?: string;
};

function toOptions<T extends string>(
  options: readonly Option<T>[] | readonly T[],
): Option<T>[] {
  return options.map((o) =>
    typeof o === "string" ? { id: o, label: `// ${o.toUpperCase()}` } : o,
  );
}

/** HUD-style tab bar for picking one of N styles. */
export function StyleSelector<T extends string>({
  label,
  value,
  options,
  onChange,
  swatch = false,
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
            data-skin-id={opt.id}
            title={opt.hint ?? opt.label}
            onClick={() => onChange(opt.id)}
          >
            {swatch ? (
              <span className="style-swatch" aria-hidden="true">
                <i />
              </span>
            ) : null}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Skin ids match `themes` keys in framekit core. */
export const SITE_SKINS: readonly Option<ThemeName>[] = themeSkins.map(
  ({ id, label, hint }) => ({ id, label, hint }),
);

export type SiteSkin = ThemeName;

const SKIN_KEY = "framekit-site-skin";

export function isLightSkin(id: ThemeName): boolean {
  return isLightTheme(id);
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
