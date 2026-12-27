# 03 · New applications

[← User guide](README.md)

Greenfield path: scaffold with `create-app.sh`, then grow screens with framekit widgets.

## Scaffold

From a built framekit checkout:

```bash
bash scripts/create-app.sh ../my-app \
  --template react-ts \
  --theme gis \
  --framekit link \
  --git
```

| Template | Stack |
| --- | --- |
| `react-ts` | Vite + React + TypeScript |
| `react-js` | Vite + React + JavaScript |
| `chakra-ts` | Vite + React + Chakra v3 + framekit/chakra |

`--framekit link` writes a relative `file:` dependency to the kit. Use `git` or `vendor` when the app will leave the monorepo layout.

## What you get

- App shell importing `@bsommers/framekit/styles.css`
- Sample cards / chips / divider
- Optional `ThemeRoot` + `ConfidentialityBanner` when `--theme gis`
- Smoke + unit tests and `scripts/verify.sh` (tiered)

## Develop

```bash
cd ../my-app
npm run dev
npm run verify   # or bash scripts/verify.sh --quick
```

## Recommended structure

```
my-app/
├── src/
│   ├── theme.ts          — re-export / extend FramekitTheme
│   ├── App.tsx           — ThemeRoot + routes
│   ├── components/       — app-specific composites on framekit widgets
│   └── pages/
├── package.json          — depends on framekit
└── scripts/verify.sh
```

Keep **layout** (grids, stacks) in the app. Keep **surfaces** (cards, chips, dialogs) on framekit.

## Adding product widgets

Prefer composing `@bsommers/framekit/react` in `src/components/` first. Promote to the kit only when two+ apps need the same control — then follow [05-building-widgets.md](05-building-widgets.md).

## Next

Existing app migration → [04](04-existing-applications.md) · How-to recipes → [../how-to.md](../how-to.md)
