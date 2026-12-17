# Widget layer walkthrough

Framework-agnostic StyleObject factories live in `framekit/widgets`. React components are re-exported from `framekit/react`.

```ts
import { buttonStyles, toCssText } from "framekit/widgets";
// or
import { Button, MetricCard, WidgetKitchenSink } from "framekit/react";
```

Domains included in the MVP pack: primitives, forms, feedback, navigation, data/dashboard, overlays, commerce, content, ops, finance.

See the research report: [Frontend build kit widget systems](../../reports/Frontend%20build%20kit%20widget%20systems.md) (when generated) and [architecture notes](../architecture/WIDGET-LAYER.md).
