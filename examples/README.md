# Examples

| Directory | Intent |
| --- | --- |
| [`playground/`](./playground/) | Vite gallery (live + static → `docs/gallery/`) |
| [`vanilla/`](./vanilla/) | Framework-free `frameStyles` demo |
| [`puzzle/`](./puzzle/) | Interlocking puzzle board (`framekit/react`); see [docs](../docs/examples/puzzle.md) |
| Starter templates | Prefer `bash scripts/create-app.sh` (`starter/react-ts`, `react-js`, `chakra-ts`) |

## Style selector

Playground, vanilla, and the GitHub Pages hub share a [bilism.org](https://bilism.org/)-style HUD theme selector. Ids match `themes` in code:

`grid` · `neon` · `gis` · `terminal` · `harbor` · `ember` · `glacier` · `meadow` · `volt`

Choice persists in `localStorage` under `framekit-site-skin` and syncs across same-origin tabs. Playground also uses the same tab pattern for tone / variant / elevation, and drives `ThemeRoot` from `getTheme(skin)`.

Shared script: [`docs/assets/js/style-selector.js`](../docs/assets/js/style-selector.js). Portable HUD-selector pattern (for other repos) lives in swe-skills-2 `building-github-pages-sites` → `references/hud-style-selector.md`.

## Playground

```bash
cd examples/playground
npm install
npm run dev          # http://127.0.0.1:5173
npm run build        # writes static site to ../../docs/gallery
```

## Docs

- Walkthroughs: [docs/examples](../docs/examples/README.md)  
- New / existing apps: [user-guide](../docs/user-guide/README.md)  
- FE engineer: [frontend-engineer.md](../docs/frontend-engineer.md)  
