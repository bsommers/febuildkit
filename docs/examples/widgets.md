# Widget layer walkthrough

[← Walkthroughs](README.md)

Framework-agnostic StyleObject factories live in `@bsommers/framekit/widgets`. React components are re-exported from `@bsommers/framekit/react`.

```ts
import { buttonStyles, widgetCatalog, toCssText } from "@bsommers/framekit/widgets";
import { Button, MetricCard, Dialog, Drawer, WidgetKitchenSink } from "@bsommers/framekit/react";
```

## Catalog (39)

Button, IconButton, Badge, Avatar, Progress, Skeleton, Spinner, Alert, TextField, TextArea, Select, Switch, FormField, Kbd, MetricCard, DataTable, Tabs, Dialog, Drawer, Popover, Breadcrumbs, EmptyState, Timeline, StatusDot, ProductCard, Price, Money, SparkBar, Callout, CodeBlock, LogLine, Stepper, TagList, Pagination, Banner, CartLine, ArticleCard, HealthPill, TrendBadge.

## Domains

Primitives · forms · feedback · navigation · data/dashboard · overlays · commerce · content · ops/finance chrome.

## Kitchen sink

```tsx
import { WidgetKitchenSink } from "@bsommers/framekit/react";
<WidgetKitchenSink />
```

## Further reading

- [architecture/WIDGET-LAYER.md](../architecture/WIDGET-LAYER.md)  
- [user-guide/05-building-widgets.md](../user-guide/05-building-widgets.md)  
- Research: [reports/Frontend build kit widget systems.md](../../reports/Frontend%20build%20kit%20widget%20systems.md)  
