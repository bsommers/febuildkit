# Purpose

## Problem

Framed visuals (cards, chips, tickets, coupons, dividers) are rebuilt per framework and per design system, with ad-hoc shapes, shadows and unsafe string interpolation. framekit centralises shape + surface styling in one data-driven engine with thin adapters.

## Goals (spec §0)

1. **One source of truth:** each shape, variant, elevation and tone is a single entry in `src/core`; React, Chakra, types, gallery and tests derive from it.
2. **Framework-agnostic output:** a flat `StyleObject` (React `style`, Emotion/styled-components, Vue `:style`, Chakra) or, via `toCssText`, a CSS declaration string.
3. **Static-system compatible:** geometry and shadows use `--fk-*` custom properties, so the same definitions work in precompiled recipes or plain CSS.
4. **Safe by default:** every interpolated caller value is validated; no name lookup resolves to an `Object.prototype` member.
5. **Accessible themes:** every tone pair is WCAG-checked (>= 4.5) by tests.
6. **ESM + CJS + `.d.ts`** for every entry point.

## Non-goals

- No runtime CSS-in-JS engine.
- No layout primitives (grid/stack).
- No animation library.
- No dark-mode logic in the React adapter (callers supply dark tones; Chakra gets dark mode via semantic tokens).

## Threat model (spec §3)

Caller-supplied values (`cut`, `padding`, `radius`, `borderWidth`, tones, theme colours) end up in CSS. Attackers who control them could:

| Threat | Example | Mitigation |
| --- | --- | --- |
| CSS / declaration injection | `1px; background:url(..)`, `1px}body{display:none` | `STRUCTURAL` regex rejects `; { } < > \ \n \r \f` and `/*` |
| Resource loads / script vectors | `url(...)`, `image-set(`, `expression(`, `@import`, `javascript:` | `RESOURCE` regex |
| Attribute breakout | `0" onmouseover="alert(1)` | `QUOTES` regex on values (quotes are allowed only in `toCssText` for font names) |
| Prototype pollution / inherited lookup | shape `"__proto__"`, `"constructor"`, `"toString"`, `"valueOf"` | every name lookup uses `hasOwn`; unknown names fall back to defaults |
| Class-list injection | injected shape name in `frameClassName` | unknown names replaced by defaults |
| Bad property names / numbers | `NaN`, `Infinity`, malformed props | `toCssText` property regex; non-finite lengths throw |

APIs: `isSafeCssValue`, `assertSafeCssValue(v, name)` (throws `TypeError`), `hasOwn`. Still allowed: `calc()`, `clamp()`, `color-mix()`.

**Caller duty:** HTML-escape `toCssText` output before placing it in a `style="…"` attribute.

See [architecture](architecture.md) for where validation sits, and the [docs hub](README.md).
