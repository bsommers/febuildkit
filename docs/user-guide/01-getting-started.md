# 01 · Getting started

[← User guide](README.md)

Canonical onboarding lives in [../GETTING_STARTED.md](../GETTING_STARTED.md). Summary for app developers:

## Prerequisites

- Node 24 (see repo `.nvmrc`) or engines `^22.22.2 || ^24.15.0 || >=26.0.0`
- A bundler that understands `package.json` `exports` (Vite, webpack 5+, etc.)

## Consume framekit

```bash
# From a sibling checkout after building framekit:
npm install file:../febuildkit

# Or from GitHub:
npm install github:bsommers/febuildkit#main
```

```ts
import { Card, Button } from "@bsommers/framekit/react";
import "@bsommers/framekit/styles.css";
```

## Verify the kit itself

```bash
cd febuildkit && npm ci && npm run check
```

## Next

- Concepts → [02-concepts.md](02-concepts.md)  
- New app → [03-new-applications.md](03-new-applications.md)  
- Existing app → [04-existing-applications.md](04-existing-applications.md)  
