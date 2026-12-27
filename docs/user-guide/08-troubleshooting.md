# 08 · Troubleshooting & FAQ

[← User guide](README.md)

## FAQ

### Is framekit a replacement for Chakra / MUI / shadcn?

No. It is a **surface + widget** kit with swappable adapters. You can use it alone (StyleObject + React) or beside those libraries. Chakra is an optional bridge, not the source of truth.

### Can I use it without React?

Yes. `@bsommers/framekit` and `@bsommers/framekit/widgets` + `@bsommers/framekit/headless` need no React. Vue/Solid helpers are available; or use `toCssText`.

### Where do charts go?

In [lumagrid](https://github.com/bsommers/lumagrid) or your existing chart library. Share tokens with `@bsommers/framekit/peers`.

### Why is dialog focus wrong?

Headless stubs handle Escape/ARIA but not focus trap. Use native `<dialog showModal()>` or Ark UI.

---

## Common errors

### Vite: `ENOTDIR` resolving `@bsommers/framekit/styles.css`

Alias the CSS **file** before any package root alias:

```ts
{ find: "@bsommers/framekit/styles.css", replacement: pathToStylesCss },
{ find: "@bsommers/framekit", replacement: pathToDistOrSrc },
```

### Module not found `@bsommers/framekit/react`

Build the kit (`npm run build`) or install a package that includes `dist/`. Check `package.json` `exports`.

### `create-app.sh` exits 1

Target directory must be empty (or not exist). Use `--dry-run` to print the plan.

### `create-app.sh` exits 2

Bad flags/enums (`--template`, `--theme`, `--framekit`, `--remote` pattern).

### Tone falls back to neutral

Register the tone on the provider/theme or pass `createTone(...)`.

### Types complain about `type` specified more than once

Don’t set `type="button"` and also spread a headless bag that includes `type`. Spread the bag alone (it already sets `type`).

### Spinner ignores reduced motion

Ensure `@bsommers/framekit/styles.css` is loaded — it disables `fk-spin` under `prefers-reduced-motion: reduce`.

### Starter tests fail on leftover `__TOKEN__`

Substitution bug or wrong template path — re-run with `--dry-run` and inspect; fix templates under `starter/`.

---

## Getting help

- Spec: [BUILD-SPEC.md](../BUILD-SPEC.md)  
- Assumptions: [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)  
- Security: [SECURITY.md](../../SECURITY.md)  
- Issues: https://github.com/bsommers/febuildkit/issues  
