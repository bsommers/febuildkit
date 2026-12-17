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
