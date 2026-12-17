# Handoff — themes + style selector

## Decisions (user words)
- Add a bilism.org-style selector; then make up 5 more example styles/themes selectable in code, playground, examples, and GitHub Pages.

## What landed
- Nine `themes` keys: gis, grid, neon, terminal + **harbor, ember, glacier, meadow, volt**
- `getTheme` / `themeNames`; WCAG tests green; Pages/playground/vanilla share ids via `framekit-site-skin`
- Playground `ThemeRoot` follows theme selector; gallery rebuilt

## Dead ends
- None this slice.

## Tooling / skills
- Framekit selector stays in-repo (`docs/assets/js/style-selector.js`).
- Portable pattern PR: https://github.com/bsommers/swe-skills-2/pull/32 (`feat/pages-hud-style-selector`).

## Resume
```bash
cd /home/bill/src/frontend/frontend_buildkit
npm run check
# commit only when asked
```