# Agent context

- Read [docs/BUILD-SPEC.md](docs/BUILD-SPEC.md) first; it is the rebuild contract. Docs in `docs/` describe the target and must not contradict it.
- Ignore `raw/` (source scans); do not read, edit or cite it in docs.
- npm package name is `framekit`; GitHub repo is `bsommers/febuildkit`.
- Only the public sample theme `gis` and built-in tones may appear. Never add proprietary brand names, fonts or colours.
- Mark spec gaps (§4, §11, §12–13.1, OCR GAPs) as TBD; don't invent values.
- Safety rules: validate interpolated CSS values; look up names via `hasOwn`.
- No absolute machine paths in docs. Don't commit unless asked.
