/**
 * Framework-agnostic widget StyleObject factories.
 * Pair with React wrappers in `@bsommers/framekit/react` (`./widgets` re-exports)
 * or apply via `toCssText` in Vue/Svelte/vanilla.
 */
export * from "./types.js";
export * from "./styles.js";
export * from "./semantic-studio-surfaces.js";

export const widgetCatalog = [
  "Button",
  "IconButton",
  "Badge",
  "Avatar",
  "Progress",
  "Skeleton",
  "Spinner",
  "Alert",
  "TextField",
  "TextArea",
  "Select",
  "Switch",
  "FormField",
  "Kbd",
  "MetricCard",
  "DataTable",
  "Tabs",
  "Dialog",
  "Drawer",
  "Popover",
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
