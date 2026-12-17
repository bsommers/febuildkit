/**
 * Framework-agnostic widget StyleObject factories.
 * Pair with React wrappers in `framekit/react` (`./widgets` re-exports)
 * or apply via `toCssText` in Vue/Svelte/vanilla.
 */
export * from "./types.js";
export * from "./styles.js";

export const widgetCatalog = [
  "Button",
  "Badge",
  "Avatar",
  "Progress",
  "Skeleton",
  "Alert",
  "TextField",
  "FormField",
  "MetricCard",
  "DataTable",
  "Tabs",
  "Dialog",
  "Breadcrumbs",
  "EmptyState",
  "Timeline",
  "StatusDot",
  "ProductCard",
  "Price",
  "Money",
  "SparkBar",
  "Callout",
  "CodeBlock",
  "LogLine",
  "Stepper",
  "TagList",
  "Pagination",
  "Banner",
  "CartLine",
  "ArticleCard",
  "HealthPill",
  "TrendBadge",
] as const;

export type WidgetName = (typeof widgetCatalog)[number];
