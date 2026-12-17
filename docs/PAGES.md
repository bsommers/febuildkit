# GitHub Pages site

Published from the `docs/` folder via [`.github/workflows/pages.yml`](../.github/workflows/pages.yml).

**Live URL:** https://bsommers.github.io/febuildkit/

## Contents

| Path | Role |
| --- | --- |
| `index.html` | Neon-grid showcase: hero, gallery, architecture, recipes, capability filter, Markdown hub |
| `examples-gallery.html` | Full examples gallery of SVG renders |
| `gallery/` | Interactive Vite playground build |
| `assets/` | Logo, icons, gallery SVGs, CSS, bundled `md-viewer.js` |
| `.nojekyll` | Disable Jekyll so `_` paths and assets serve as-is |

## Local preview

```bash
npm run site:build
npx --yes serve docs -p 4173
# open http://127.0.0.1:4173/
# Markdown: http://127.0.0.1:4173/?doc=purpose.md
```

## Rebuild Markdown viewer

Source: `site-src/md-viewer.ts`. Output: `docs/assets/js/` (committed for zero-build Pages, rebuilt in CI).

```bash
npm run site:build
npm run test:pages
```

## Repo settings

GitHub → Settings → Pages → Source: **GitHub Actions** (workflow `pages.yml`).

## External fonts

The hub loads Google Fonts (Fira Code, IBM Plex, Orbitron) from fonts.googleapis.com. No @fontsource packages are installed, so this external request is kept; self-hosting is TBD.

## Skin-aware code and examples

`docs/assets/css/site.css` and `examples/playground/src/playground.css` define `--code-*` / `--pg-code-*` variables (background, foreground, border, comment, keyword, string, number, title, builtin) per `html[data-skin]` for all nine skins (gis, grid, neon, terminal, harbor, ember, glacier, meadow, volt). `pre`, inline `code`, highlight.js tokens, example cards and playground cells consume them, so light skins (gis, glacier, meadow) and dark skins both stay readable. `tests/skin-code-bg.test.ts` guards that every skin has the rules.
