# Frontend engineer guide

[← Docs hub](README.md) · [User guide](user-guide/README.md) · [Architecture](architecture.md)

This guide is for engineers who **build and extend** framekit itself, or who own the frontend integration of framekit inside product applications. It assumes TypeScript, modern bundlers (Vite), and familiarity with React (Vue/Solid paths are noted where they diverge).

## Mental model

| You need… | Own it in… | Do not… |
| --- | --- | --- |
| Colors, radii, shapes, shadows | `src/core` | Put look rules only in React |
| A reusable control’s chrome | `src/widgets/styles.ts` | Duplicate CSS in every app |
| ARIA / open state / Escape | `src/headless` (or Ark in the app) | Reimplement focus traps ad hoc per screen |
| JSX / hooks | `src/react` | Import React from core |
| Charts | lumagrid + `@bsommers/framekit/peers` | Add D3 to this package |
| Data grid behavior | TanStack Table + framekit styles | Rebuild Syncfusion |

```
App screens
   └── adapters (react/vue/solid/chakra)
         ├── widgets (StyleObject)
         ├── headless (prop bags)
         └── core (tokens / frameStyles)
```

## Ownership map

| Path | Owner concerns |
| --- | --- |
| `src/core/*` | Purity, CSS safety, BUILD-SPEC parity, zero framework imports |
| `src/widgets/*` | Catalog completeness, StyleObject-only, domain naming |
| `src/headless/*` | Stable prop bag shape; document Ark swap |
| `src/react/*` | Thin binding; `"use client"`; re-export core |
| `src/vue`, `src/solid` | No framework runtime imports in-package |
| `src/chakra/*` | Optional peers; recipe mapping only |
| `src/peers/*` | Bridges without hard deps on peer packages |
| `starter/`, `scripts/create-app.sh` | Token substitution, empty-dir safety, verify |
| `tests/` | Acceptance gates for every public change |
| `docs/` | Counts and recipes stay in sync with exports |

## Day-to-day workflow (kit repo)

```bash
nvm use && npm ci
npm run test:watch          # while editing
npm run check               # before PR
```

For a quick source check before installing dependencies, run this command from the repository root with Node 24 or 26.

```bash
node --permission --allow-fs-read="$PWD" scripts/check-css.mjs
```

The script checks that `toLength(12)` returns `"12px"` and that `isSafeCssValue("url(example)")` returns `false`. It prints one JSON line, `["12px",false]`, on success and exits nonzero on a mismatch. It reads the source file directly and needs no build. Run the full suite before opening a PR.

PR expectations ([CONTRIBUTING.md](../CONTRIBUTING.md)):

1. Cite the BUILD-SPEC section you touch.  
2. One concern per PR when possible (shape vs widget vs docs).  
3. Update docs counts when public catalogs change.  
4. No proprietary brand assets.

## Extending: decision tree

```
New UI need?
├─ Is it a new geometric look? ──► shape / variant / elevation in core
├─ Is it chrome for a control? ──► *Styles() in widgets + optional React wrap
├─ Is it interaction/a11y? ──► headless prop bag (or Ark in app)
├─ Is it framework wiring only? ──► adapter (react/vue/solid/chakra)
└─ Is it charts/grid/editor? ──► peer package; theme via framekit/peers
```

## Integrating into product frontends

### Greenfield

Prefer `create-app.sh` so ThemeRoot, styles.css, and verify scripts land consistently. See [user-guide/03-new-applications.md](user-guide/03-new-applications.md).

### Brownfield

1. Add dependency (`file:` / git / npm).  
2. Import `@bsommers/framekit/styles.css` once.  
3. Introduce `ThemeRoot` at the shell (optional).  
4. Replace leaf components first (Button, Badge, Card)—not page layouts.  
5. Keep existing CSS modules/Tailwind for layout; framekit owns **surfaces**.  
6. For dialogs already using a library (Radix/Headless UI), either keep that library and apply `*Styles()`, or migrate to framekit Dialog / Ark.

See [user-guide/04-existing-applications.md](user-guide/04-existing-applications.md).

### Design-system hosts

- Export tokens via `themeCssVars` / `FramekitTheme`.  
- Prefer `@bsommers/framekit/widgets` in non-React hosts.  
- Publish **your** domain pack as a separate package that depends on `@bsommers/framekit`, rather than forking this repo.

## Quality bars

| Bar | Command / artifact |
| --- | --- |
| Types | `npm run typecheck` |
| Unit / component | `npm test` |
| Dist exports | `npm run build` (tsup entries in `tsup.config.ts`) |
| Starter | `npm run test:starter` |
| CSS safety | `tests/security.test.ts` |
| Puzzle masks | `tests/puzzle.test.ts` |
| MWG (dialogs, motion) | Manual / agent-browser — see STACK.md |

## Modern Web Guidance checklist (FE)

When you touch overlays or motion:

- [ ] Prefer native `<dialog showModal()>` or Ark for inert + focus return  
- [ ] Honor `prefers-reduced-motion` (see `src/styles.css`)  
- [ ] Reserve space for skeletons / async media (CLS)  
- [ ] Support `color-scheme` / caller dark tones (no hidden dark toggle in core)

## API surface you should treat as public

Anything in `package.json` `exports`. Prefer:

```ts
import { … } from "@bsommers/framekit";
import { … } from "@bsommers/framekit/react";
import { … } from "@bsommers/framekit/widgets";
```

Deep imports into `@bsommers/framekit/dist/...` or repo `src/` from apps are unsupported.

## Related chapters

- [05 · Building widgets](user-guide/05-building-widgets.md)  
- [06 · Extending core](user-guide/06-extending-core.md)  
- [07 · Frameworks and peers](user-guide/07-frameworks-and-peers.md)  
- [08 · Troubleshooting](user-guide/08-troubleshooting.md)  
- [how-to.md](how-to.md)  
- [architecture/STACK.md](architecture/STACK.md)  
