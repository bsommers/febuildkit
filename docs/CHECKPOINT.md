# Checkpoint — febuildkit / framekit

**Updated:** 2026-12-16 (nine sample themes + selector)

## Done
- Public repo: https://github.com/bsommers/febuildkit (`framekit` npm)
- Core + React + Chakra + headless + widgets + Vue/Solid + peers
- Full docs suite + GitHub Pages hub (`docs/index.html`) + examples gallery
- **Nine sample themes** in `themes` / `getTheme` / `themeNames` (WCAG-checked):
  - Existing: `gis`, `grid`, `neon`, `terminal`
  - New examples: `harbor`, `ember`, `glacier`, `meadow`, `volt`
- bilism.org-style HUD selector ids match theme keys (`framekit-site-skin`):
  - Pages: `docs/assets/js/style-selector.js` + `site.css` skins
  - Playground: ThemeRoot follows selector; tone/variant/elevation tabs
  - Vanilla: theme palette passed into `frameStyles`
  - `docs/gallery/` rebuilt

## Docs map
- Hub: `docs/README.md`
- Users: `docs/user-guide/`
- FE engineers: `docs/frontend-engineer.md`
- System: `docs/architecture.md` + `docs/architecture/*`

## Branch / dirty
- Pages + style-selector work is uncommitted (includes gallery rebuild). Do not commit unless asked.

## Tooling capture
- In-repo: `docs/assets/js/style-selector.js` (framekit-skinned; stays here).
- Promoted pattern: swe-skills-2 branch `feat/pages-hud-style-selector` → portable `references/style-selector.js` + `hud-style-selector.md`.

## Not done / next
1. Commit + push febuildkit when asked (Pages + themes + gallery)
2. Merge swe-skills-2 PR for HUD selector skill update
3. Enable GitHub Pages → Actions (`pages.yml`) if not already
4. MWG browser verification evidence
5. `framekit/testing` conformance kit

## Exact next command
```bash
cd /home/bill/src/frontend/frontend_buildkit && git status -sb && npx vitest run tests/pages-links.test.ts
```
