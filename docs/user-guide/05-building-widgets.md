# 05 · Building widgets

[← User guide](README.md) · [Frontend engineer](../frontend-engineer.md)

Two places widgets live:

1. **Product app** — composites in `src/components` (most common).  
2. **framekit repo** — StyleObject + optional React export when shared.

## Product composite (preferred first step)

```tsx
import { Card, Button, TagList } from "@bsommers/framekit/react";

export function InvoiceHeader({ id, tags }: { id: string; tags: string[] }) {
  return (
    <Card padding="lg">
      <h1>Invoice {id}</h1>
      <TagList tags={tags} />
      <Button tone="primary">Pay</Button>
    </Card>
  );
}
```

No kit change required.

## Promote into framekit

### 1. StyleObject factory (`src/widgets/styles.ts`)

```ts
export function invoiceHeaderStyles(opts: FrameOptions = {}): StyleObject {
  return {
    ...base({ variant: "surface", elevation: "sm", padding: "lg", ...opts }),
    display: "flex",
    flexDirection: "column",
    gap: 12,
  };
}
```

Rules:

- Depend only on `../core` via `base` / `frameStyles`.  
- Validate lengths through `frameStyles` / `toLength` paths.  
- No React imports.

### 2. Catalog (`src/widgets/index.ts`)

Add `"InvoiceHeader"` to `widgetCatalog`.

### 3. React wrapper (`src/react/widgets.tsx`)

```tsx
export function InvoiceHeader({ style, ...opts }: FrameOptions & StyleProps & { … }) {
  return <div style={{ ...invoiceHeaderStyles(opts), ...style }}>…</div>;
}
```

### 4. Tests + docs

- Assert StyleObject keys / `toCssText` in `tests/widgets.test.ts`.  
- Mention in `docs/examples/widgets.md` if user-facing.  
- `npm run check`.

## Headless-backed widgets

If the control opens/closes or has tabs:

1. Extend or reuse `src/headless/*` prop bags.  
2. Add `useX` in `src/react/useHeadless.ts` if React-specific state helps.  
3. Keep public props stable so Ark can replace the body later ([HEADLESS.md](../architecture/HEADLESS.md)).

## Do not put in widgets

- Chart engines, virtualized grids, rich text editors → peers  
- App routes, data fetching, auth → apps  
