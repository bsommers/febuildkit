# Getting started

[← Docs hub](README.md)

## Prerequisites

| Tool | Version | Check |
| --- | --- | --- |
| Node | `.nvmrc` = **24**; engines `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` | `node -v` |
| npm | ships with Node | `npm -v` |

Optional peers (install only what you use):

| Peer | When |
| --- | --- |
| `react` / `react-dom` ≥ 18 | `@bsommers/framekit/react` |
| `@chakra-ui/react` ≥ 3, `@emotion/react` ≥ 11 | `@bsommers/framekit/chakra` |

Vue / Solid adapters import **no** Vue/Solid runtime — only StyleObject + headless helpers. Use them from your app’s bundler.

## Setup & install (this repo)

```bash
git clone https://github.com/bsommers/febuildkit.git
cd febuildkit
nvm use
npm ci
```

## Verify installation

```bash
npm run check
# Expected: typecheck OK, vitest pass, tsup build writes dist/
```

```bash
npm run test:starter
# Expected: PASS for react-ts, react-js, chakra-ts scaffolds
```

## First run (core, no framework)

```ts
import { frameStyles, toCssText, shapeNames } from "@bsommers/framekit";

console.log(shapeNames.length); // 17
console.log(toCssText(frameStyles({ shape: "pill", variant: "solid", tone: "primary" })));
```

Or open the playground:

```bash
cd examples/playground && npm install && npm run dev
# http://127.0.0.1:5173
```

Static gallery: [gallery/index.html](gallery/index.html).

## First app (greenfield)

```bash
bash scripts/create-app.sh ../my-framekit-app \
  --template react-ts \
  --theme gis \
  --framekit link
cd ../my-framekit-app && npm run dev
```

See [user-guide/03-new-applications.md](user-guide/03-new-applications.md).

## Docs site & gallery

- Live: https://bsommers.github.io/febuildkit/
- Examples gallery: https://bsommers.github.io/febuildkit/examples-gallery.html
- Local: `npm run site:build && npx serve docs -p 4173` — see [PAGES.md](PAGES.md)

## Next steps & troubleshooting

| Goal | Go to |
| --- | --- |
| Add framekit to an existing React/Vite app | [user-guide/04-existing-applications.md](user-guide/04-existing-applications.md) |
| Use widgets / headless | [how-to.md](how-to.md) · [examples/widgets.md](examples/widgets.md) |
| Extend shapes or widgets | [frontend-engineer.md](frontend-engineer.md) |
| Package exports / Node engines | [running.md](running.md) |
| `create-app` fails / leftover tokens | [user-guide/08-troubleshooting.md](user-guide/08-troubleshooting.md) |
