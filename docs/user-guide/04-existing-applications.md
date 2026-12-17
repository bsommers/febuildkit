# 04 · Existing applications

[← User guide](README.md)

Adopt framekit **incrementally**. Do not rewrite layouts or chart stacks on day one.

## 1. Add the dependency

```bash
npm install file:../febuildkit
# or
npm install github:bsommers/febuildkit#main
```

Ensure the kit is built (`npm run build` in febuildkit) when using `file:`.

## 2. Import CSS once

In the app entry (`main.tsx` / `_app.tsx`):

```ts
import "framekit/styles.css";
```

If Vite aliases `framekit` to a folder, alias `framekit/styles.css` to the **file** first.

## 3. Optional theme shell

```tsx
import { ThemeRoot, themes } from "framekit/react";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <ThemeRoot theme={themes.gis}>{children}</ThemeRoot>;
}
```

Or map your existing design tokens into `createTone` / a custom `FramekitTheme`.

## 4. Replace leaf UI first

| Good first targets | Defer |
| --- | --- |
| Button, Badge, Chip, Card | Page grids / CSS modules layout |
| Alert, Callout, Banner | Chart library swap |
| MetricCard, TagList | Full form redesign |
| Dialog / Drawer (new screens) | Rewriting all modals at once |

```tsx
// before
<button className="btn-primary">Save</button>

// after
import { Button } from "framekit/react";
<Button tone="primary">Save</Button>
```

## 5. Coexist with other libraries

| Already using… | Strategy |
| --- | --- |
| Tailwind / CSS modules | Keep for layout/spacing; framekit for framed surfaces |
| Chakra | Use `framekit/chakra` or ThemeRoot + Chakra side by side carefully |
| Radix / Headless UI | Keep behavior; apply `*Styles()` from `framekit/widgets` on parts |
| Recharts / Nivo | Keep; or adopt lumagrid + `framekit/peers` theme bridge |
| MUI | Optional later bridge; do not force a rewrite |

## 6. Next.js / SSR notes

- `framekit/react` ships a `"use client"` banner — import interactive widgets from Client Components.  
- Core / widgets StyleObjects are safe on the server (`toCssText`).  
- Prefer passing StyleObjects into server-rendered HTML only after escaping.

## 7. Definition of done for adoption

- [ ] CSS imported once  
- [ ] Theme or tones decided  
- [ ] At least one production screen uses framekit surfaces  
- [ ] No deep imports into `framekit/src`  
- [ ] Charts/grids still on their peers  

## Next

Widgets → [05](05-building-widgets.md) · Troubleshooting → [08](08-troubleshooting.md)
