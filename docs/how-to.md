# How-to guide

[← Docs hub](README.md)

Task-oriented recipes for **using**, **adopting**, and **extending** framekit. Deeper narrative: [user-guide/](user-guide/README.md) · [frontend-engineer.md](frontend-engineer.md).

## Contents

- [Set up the framekit repo](#set-up-the-framekit-repo)
- [Style any element with frameStyles](#style-any-element-with-framestyles)
- [Use React widgets](#use-react-widgets)
- [Scaffold a new application](#scaffold-a-new-application)
- [Add framekit to an existing React app](#add-framekit-to-an-existing-react-app)
- [Use Vue or Solid](#use-vue-or-solid)
- [Use Chakra](#use-chakra)
- [Theme an app (gis / custom)](#theme-an-app-gis--custom)
- [Wire a dialog / tabs (headless)](#wire-a-dialog--tabs-headless)
- [Bridge tokens to lumagrid](#bridge-tokens-to-lumagrid)
- [Add a widget StyleObject + React wrapper](#add-a-widget-styleobject--react-wrapper)
- [Add a shape or variant](#add-a-shape-or-variant)
- [Debug common problems](#debug-common-problems)

---

## Set up the framekit repo

```bash
git clone https://github.com/bsommers/febuildkit.git
cd febuildkit
nvm use && npm ci && npm run check
```

---

## Style any element with frameStyles

```ts
import { frameStyles, toCssText, frameClassName } from "@bsommers/framekit";

const style = frameStyles({
  shape: "ticket",
  variant: "glass",
  tone: "primary",
  elevation: "md",
  interactive: true,
});

const css = toCssText(style);
const cls = frameClassName({ shape: "ticket", variant: "glass", interactive: true });
// "fk-frame fk-shape-ticket fk-variant-glass fk-interactive"
```

Unknown names fall back to defaults; unknown tones warn (non-production) and use `neutral`. HTML-escape `css` before `style="…"`.

---

## Use React widgets

```tsx
import {
  ThemeRoot,
  themes,
  Button,
  MetricCard,
  Dialog,
  widgetCatalog,
} from "@bsommers/framekit/react";
import "@bsommers/framekit/styles.css";

export function App() {
  return (
    <ThemeRoot theme={themes.gis}>
      <Button tone="primary">Save</Button>
      <MetricCard label="MRR" value="$12.4k" delta="+3.2%" />
      <Dialog open title="Confirm" onClose={() => {}}>
        Proceed?
      </Dialog>
      <pre>{widgetCatalog.join(", ")}</pre>
    </ThemeRoot>
  );
}
```

StyleObject-only (no React):

```ts
import { buttonStyles, metricCardStyles } from "@bsommers/framekit/widgets";
```

---

## Scaffold a new application

```bash
bash scripts/create-app.sh ../acme-ui \
  --template react-ts \
  --theme gis \
  --framekit link \
  --name acme-ui \
  --title "Acme UI"

cd ../acme-ui
npm run dev
```

| Need | Flag |
| --- | --- |
| Chakra template | `--template chakra-ts` |
| No git dependency path | `--framekit git` (+ `FRAMEKIT_GIT_URL` / `REF`) |
| Packaged tarball | `--framekit vendor` |
| Skip install | `--no-install` |
| Init git | `--git` |
| Private GitHub remote | `--remote you/acme-ui` |

Full flags: [running.md](running.md#create-app-cli). Narrative: [user-guide/03-new-applications.md](user-guide/03-new-applications.md).

---

## Add framekit to an existing React app

1. **Depend on framekit** (pick one):

```json
"dependencies": {
  "@bsommers/framekit": "file:../febuildkit"
}
```

or `npm install github:bsommers/febuildkit#main`.

2. **Import CSS once** (app root):

```ts
import "@bsommers/framekit/styles.css";
```

3. **Wrap (optional theme)**:

```tsx
import { ThemeRoot, themes, Card } from "@bsommers/framekit/react";

export function Shell({ children }) {
  return <ThemeRoot theme={themes.gis}>{children}</ThemeRoot>;
}
```

4. **Replace one surface at a time** — start with `Card` / `Button` / `Badge`; keep existing layout. Do not migrate charts into framekit; keep or add [lumagrid](https://github.com/bsommers/lumagrid) beside it.

Details: [user-guide/04-existing-applications.md](user-guide/04-existing-applications.md).

---

## Use Vue or Solid

```ts
import { buttonStyles, toVueStyle, getDialogProps } from "@bsommers/framekit/vue";
// Solid: toSolidStyle from "@bsommers/framekit/solid"
```

See [examples/vue.md](examples/vue.md) and [examples/solid.md](examples/solid.md). For production dialogs, prefer `@ark-ui/vue` / `@ark-ui/solid` + the same StyleObjects.

---

## Use Chakra

```tsx
import { Frame, Chip } from "@bsommers/framekit/chakra";
// Theme bridge lives in framekit/chakra; ThemeRoot remains on framekit/react when needed
```

Install peers: `@chakra-ui/react`, `@emotion/react`. Walkthrough: [examples/chakra.md](examples/chakra.md).

---

## Theme an app (gis / custom)

```tsx
import { ThemeRoot, themes, createTone, FramekitProvider } from "@bsommers/framekit/react";

const brand = {
  ...themes.gis,
  name: "acme",
  tones: {
    ...themes.gis.tones,
    primary: createTone("#0F766E"),
  },
};

<ThemeRoot theme={brand}>…</ThemeRoot>
```

`themeCssVars(theme)` returns a StyleObject of CSS variables for non-React hosts.

---

## Wire a dialog / tabs (headless)

```tsx
import { useDialog, useTabs } from "@bsommers/framekit/react";
// or getDialogProps / getTabsProps from "@bsommers/framekit/headless"

const d = useDialog({ defaultOpen: false });
<button {...d.trigger}>Open</button>
```

Or use the packaged `<Dialog>` / `<Tabs>` / `<Drawer>` widgets. Ark upgrade: [architecture/HEADLESS.md](architecture/HEADLESS.md).

---

## Bridge tokens to lumagrid

```ts
import { themes } from "@bsommers/framekit";
import { framekitThemeToLumagrid } from "@bsommers/framekit/peers";
import { ThemeProvider } from "lumagrid"; // in the app

const lgTheme = framekitThemeToLumagrid(themes.gis);
// map lgTheme fields into lumagrid ThemeProvider / custom theme object
```

Do not import chart renderers into framekit. See [architecture/PEERS.md](architecture/PEERS.md).

---

## Add a widget StyleObject + React wrapper

**1.** Add a factory in `src/widgets/styles.ts`:

```ts
export function bannerStyles(opts: FrameOptions = {}): StyleObject {
  return { ...base({ variant: "subtle", tone: "info", ...opts }), /* … */ };
}
```

**2.** Add the name to `widgetCatalog` in `src/widgets/index.ts`.

**3.** Add a React component in `src/react/widgets.tsx` that applies the StyleObject.

**4.** Test StyleObject safety in `tests/widgets.test.ts`; run `npm run check`.

Full checklist: [user-guide/05-building-widgets.md](user-guide/05-building-widgets.md).

---

## Add a shape or variant

1. One entry in `src/core/shapes.ts` or `variants.ts` (kind + style).  
2. Ensure every interpolated length/color passes `toLength` / `assertSafeCssValue`.  
3. Extend acceptance tests in `tests/core.test.ts` (shape × variant coverage).  
4. Update counts in docs (`running.md`, README) if public counts change.  
5. `npm run check`.

See [user-guide/06-extending-core.md](user-guide/06-extending-core.md) and [BUILD-SPEC.md](BUILD-SPEC.md).

---

## Debug common problems

### `ENOTDIR` / bad Vite alias for `@bsommers/framekit/styles.css`

**Cause:** Alias points at a directory instead of the CSS file.  
**Fix:** Alias `@bsommers/framekit/styles.css` → `…/dist/styles.css` (or `src/styles.css` in the kit repo) **before** a catch-all `@bsommers/framekit` alias.

### Type errors importing `@bsommers/framekit/react` from an app

**Cause:** Package not built, or Node resolution missing `exports`.  
**Fix:** In the kit repo run `npm run build`. Prefer `file:` / published package over deep `src/` paths.

### Dialog Escape works but focus stays outside

**Cause:** Headless stubs omit focus trap.  
**Fix:** Use native `<dialog showModal()>` or `@ark-ui/react` Dialog; keep framekit styles on parts.

### `create-app` exit 1 on target directory

**Cause:** Target is non-empty.  
**Fix:** Choose an empty path or remove leftover files; use `--dry-run` to inspect the plan.

### Unknown tone warning / fallback to neutral

**Cause:** Tone name not in built-in or provider tones.  
**Fix:** Pass `createTone(…)` via provider `tones` or theme.tones.

### Starter leftover `__TOKEN__`

**Cause:** Substitution missed a placeholder.  
**Fix:** File a bug; `create-app` is supposed to fail if tokens remain — check template and flags.
