# Running & package surface

[← Docs hub](README.md)

How to install, which entry points exist, peers, engines, and scripts. For task recipes see [how-to.md](how-to.md).

## Package identity

| Field | Value |
| --- | --- |
| npm name | `@bsommers/framekit` |
| GitHub | `bsommers/febuildkit` |
| `type` | `module` |
| License | MIT |
| Runtime deps | **none** |
| `sideEffects` | `**/*.css` |
| Publish | `publishConfig.access=public` (pre-1.0) |

## Installation in an application

### From this monorepo / local link (dev)

```bash
# In framekit repo
npm run build

# In your app package.json
"@bsommers/framekit": "file:../febuildkit"
# or use create-app --framekit link
```

### From git

```bash
npm install github:bsommers/febuildkit#main
```

Env for starter git mode: `FRAMEKIT_GIT_URL`, `FRAMEKIT_GIT_REF`.

### Optional peers

```bash
npm install react react-dom                 # framekit/react
npm install @chakra-ui/react @emotion/react  # framekit/chakra
# optional later in the app:
npm install @ark-ui/react                  # full a11y machines
npm install lumagrid                       # charts; use framekit/peers bridge
```

## Exports

Each JS entry exposes ESM (`.js` + `.d.ts`) and CJS (`.cjs` + `.d.cts`).

| Subpath | Source | Use when |
| --- | --- | --- |
| `@bsommers/framekit` | `src/core` | Core engine only (any framework / Node) |
| `@bsommers/framekit/widgets` | `src/widgets` | StyleObject factories without React |
| `@bsommers/framekit/headless` | `src/headless` | Dialog/tabs/combobox prop bags |
| `@bsommers/framekit/react` | `src/react` | React components + hooks (re-exports core) |
| `@bsommers/framekit/vue` | `src/vue` | `toVueStyle` + widgets + headless |
| `@bsommers/framekit/solid` | `src/solid` | `toSolidStyle` + widgets + headless |
| `@bsommers/framekit/chakra` | `src/chakra` | Chakra v3 recipe / theme bridge |
| `@bsommers/framekit/peers` | `src/peers` | `framekitThemeToLumagrid` |
| `@bsommers/framekit/studio` | `src/studio` | Optional music studio widgets (React): player, waveform, meters, lyrics |
| `@bsommers/framekit/studio-visualizers` | `src/studio/visualizers.ts` | Canvas visualizers; load with `import()` |
| `@bsommers/framekit/studio.css` | `src/studio/studio.css` | Styles for the studio widgets |
| `@bsommers/framekit/styles.css` | `src/styles.css` | Hover / focus / spinner keyframes |
| `@bsommers/framekit/package.json` | — | Conditional exports resolution |

```ts
import { frameStyles, themes } from "@bsommers/framekit";
import { buttonStyles } from "@bsommers/framekit/widgets";
import { getDialogProps } from "@bsommers/framekit/headless";
import { Button, useDialog } from "@bsommers/framekit/react";
import { toVueStyle } from "@bsommers/framekit/vue";
import { framekitThemeToLumagrid } from "@bsommers/framekit/peers";
import "@bsommers/framekit/styles.css";
```

## Node & scripts

| Script | Meaning |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `vitest run` |
| `npm run build` | `tsup` + copy `styles.css` → `dist/` |
| `npm run check` | typecheck + test + build (release gate) |
| `npm run test:starter` | scaffold smoke via `scripts/test-starter.sh` |

Node: `.nvmrc` **24**; `engines`: `^22.22.2 || ^24.15.0 || >=26.0.0`.

## create-app CLI

```bash
bash scripts/create-app.sh <dir> [options]
```

| Flag | Values | Default |
| --- | --- | --- |
| `--template` | `react-ts` \| `react-js` \| `chakra-ts` | `react-ts` |
| `--theme` | `default` \| `gis` | `default` |
| `--name` | package name | dir basename |
| `--title` | HTML title | from name |
| `--framekit` | `link` \| `git` \| `vendor` | `link` |
| `--remote` | `owner/repo` | — (implies `--git`) |
| `--git` | init + initial commit | off |
| `--no-install` | skip `npm install` / verify | off |
| `--dry-run` | print plan only | off |

Exit codes: `0` success, `1` failure (e.g. non-empty target), `2` usage error.

## Counts (current)

| Axis | Count |
| --- | --- |
| Shapes | 17 (includes `puzzle`) |
| Variants | 15 |
| Elevations | 9 |
| Widget catalog | 39 |

## Gallery / playground

```bash
cd examples/playground
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # static → docs/gallery/
```
