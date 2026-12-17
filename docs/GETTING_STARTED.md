# Getting started

> **Honest status:** the library is being rebuilt from [BUILD-SPEC.md](BUILD-SPEC.md). Commands below follow the spec's release gate; exact `package.json` scripts are **TBD** (spec §12–13.1). Treat this page as the intended workflow.

## Prerequisites

- Node: `.nvmrc = 24`; engines `^22.22.2 || ^24.15.0 || >=26.0.0` (warn only).
- npm.
- Optional peers for adapters: `react >= 18`, `react-dom >= 18`, `@chakra-ui/react >= 3`, `@emotion/react >= 11`. See [running.md](running.md).

## Setup

```bash
git clone https://github.com/bsommers/febuildkit.git
cd febuildkit
nvm use
npm ci
```

## Verify

```bash
npm run check          # release gate: must pass (contents TBD)
npm run test:starter   # starter-pack gate (once starter/ exists)
npm audit --audit-level=high
```

The test suites (vitest, jsdom) are specified in BUILD-SPEC §15: core, security, React, Chakra, themes, starter.

## First run

Once `src/core` exists, try the engine with no framework:

```ts
import { frameStyles, toCssText } from "framekit";

console.log(toCssText(frameStyles({ shape: "pill", variant: "solid" })));
```

See the [vanilla walkthrough](examples/vanilla.md).

## Next steps

- [Purpose](purpose.md) and [architecture](architecture.md)
- [How-to recipes](how-to.md)
- [Planned example apps](../examples/README.md)
- [Contributing](../CONTRIBUTING.md)
