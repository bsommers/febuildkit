import {
  createElement,
  forwardRef,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  alertStyles,
  avatarStyles,
  badgeStyles,
  breadcrumbStyles,
  buttonStyles,
  calloutStyles,
  codeBlockStyles,
  dialogPanelStyles,
  emptyStateStyles,
  errorStyles,
  formFieldStyles,
  hintStyles,
  inputStyles,
  labelStyles,
  logLineStyles,
  metricCardStyles,
  moneyStyles,
  productCardStyles,
  progressFillStyles,
  progressTrackStyles,
  skeletonStyles,
  sparkBarStyles,
  statusDotStyles,
  stepStyles,
  stepperStyles,
  tabStyles,
  tabsListStyles,
  tableStyles,
  tdStyles,
  thStyles,
  timelineItemStyles,
} from "../widgets/styles.js";
import type { FrameOptions } from "../core/index.js";
import { Chip, Frame } from "./components.js";

type StyleProps = { style?: CSSProperties; className?: string };

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> &
    FrameOptions & { size?: "sm" | "md" | "lg" }
>(function Button({ size, shape, variant, tone, elevation, padding, interactive, style, ...rest }, ref) {
  return (
    <button
      ref={ref}
      style={{
        ...buttonStyles({ size, shape, variant, tone, elevation, padding, interactive }),
        ...style,
      }}
      {...rest}
    />
  );
});

export function Badge({
  children,
  style,
  ...opts
}: { children?: ReactNode } & FrameOptions & StyleProps) {
  return (
    <span style={{ ...badgeStyles(opts), ...style }}>{children}</span>
  );
}

export function Avatar({
  initials = "?",
  style,
  ...opts
}: { initials?: string } & FrameOptions & StyleProps) {
  return (
    <span style={{ ...avatarStyles(opts), ...style }} aria-hidden>
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function Progress({
  value,
  tone = "primary",
  style,
}: {
  value: number;
  tone?: FrameOptions["tone"];
  style?: CSSProperties;
}) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ ...progressTrackStyles(), ...style }}
    >
      <div style={progressFillStyles(value, { tone })} />
    </div>
  );
}

export function Skeleton({ style }: StyleProps) {
  return <div style={{ ...skeletonStyles(), ...style }} aria-hidden />;
}

export function Alert({
  kind = "info",
  title,
  children,
  style,
}: {
  kind?: "info" | "success" | "warning" | "danger";
  title?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div role="status" style={{ ...alertStyles({ kind }), ...style }}>
      <div>
        {title ? <div style={{ fontWeight: 700, marginBottom: 4 }}>{title}</div> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function FormField({
  label,
  hint,
  error,
  children,
  style,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const id = useId();
  return (
    <div style={{ ...formFieldStyles(), ...style }}>
      <label htmlFor={id} style={labelStyles()}>
        {label}
      </label>
      {createElement("div", { id: `${id}-control` }, children)}
      {hint && !error ? <div style={hintStyles()}>{hint}</div> : null}
      {error ? <div style={errorStyles()}>{error}</div> : null}
    </div>
  );
}

export const TextField = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FrameOptions
>(function TextField({ style, tone, variant, shape, ...rest }, ref) {
  return (
    <input
      ref={ref}
      style={{ ...inputStyles({ tone, variant, shape }), ...style }}
      {...rest}
    />
  );
});

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FrameOptions
>(function TextArea({ style, tone, variant, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      style={{ ...inputStyles({ tone, variant }), minHeight: 96, ...style }}
      {...rest}
    />
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & FrameOptions
>(function Select({ style, tone, ...rest }, ref) {
  return (
    <select ref={ref} style={{ ...inputStyles({ tone }), ...style }} {...rest} />
  );
});

export function MetricCard({
  label,
  value,
  delta,
  children,
  style,
  ...opts
}: {
  label: string;
  value: string;
  delta?: string;
  children?: ReactNode;
} & FrameOptions &
  StyleProps) {
  return (
    <div style={{ ...metricCardStyles(opts), ...style }}>
      <div style={{ fontSize: "0.75rem", color: "#766D66", fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
        {value}
      </div>
      {delta ? <div style={{ fontSize: "0.8125rem", color: "#4A7C59" }}>{delta}</div> : null}
      {children}
    </div>
  );
}

export function DataTable({
  columns,
  rows,
  style,
}: {
  columns: string[];
  rows: Array<Array<ReactNode>>;
  style?: CSSProperties;
}) {
  return (
    <table style={{ ...tableStyles(), ...style }}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} style={thStyles()}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} style={tdStyles()}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Tabs({
  items,
  value,
  onChange,
  style,
}: {
  items: Array<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
  style?: CSSProperties;
}) {
  return (
    <div role="tablist" style={{ ...tabsListStyles(), ...style }}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          style={tabStyles(value === item.id)}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Dialog({
  open,
  title,
  children,
  onClose,
  style,
  ...rest
}: {
  open: boolean;
  title: string;
  children?: ReactNode;
  onClose?: () => void;
} & DialogHTMLAttributes<HTMLDialogElement>) {
  return (
    <dialog
      open={open}
      style={{ ...dialogPanelStyles(), ...style }}
      onClose={onClose}
      {...rest}
    >
      <h2 style={{ margin: "0 0 12px", fontSize: "1.125rem" }}>{title}</h2>
      {children}
      {onClose ? (
        <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
          <Button type="button" variant="outline" tone="neutral" onClick={onClose}>
            Close
          </Button>
        </div>
      ) : null}
    </dialog>
  );
}

export function Breadcrumbs({
  items,
  style,
}: {
  items: Array<{ label: string; href?: string }>;
  style?: CSSProperties;
}) {
  return (
    <nav aria-label="Breadcrumb" style={{ ...breadcrumbStyles(), ...style }}>
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
          {i > 0 ? <span aria-hidden style={{ color: "#C4C4C4" }}>/</span> : null}
          {item.href ? (
            <a href={item.href} style={{ color: "#A15E3D" }}>
              {item.label}
            </a>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({
  title,
  children,
  style,
}: {
  title: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={{ ...emptyStateStyles(), ...style }}>
      <div style={{ fontWeight: 700 }}>{title}</div>
      {children}
    </div>
  );
}

export function Timeline({
  items,
  style,
}: {
  items: Array<{ title: string; detail?: string; tone?: FrameOptions["tone"] }>;
  style?: CSSProperties;
}) {
  return (
    <div style={style}>
      {items.map((item, i) => (
        <div key={i} style={timelineItemStyles()}>
          <span style={{ ...statusDotStyles(item.tone), marginTop: 6 }} />
          <div>
            <div style={{ fontWeight: 600 }}>{item.title}</div>
            {item.detail ? (
              <div style={{ fontSize: "0.8125rem", color: "#766D66" }}>{item.detail}</div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatusDot({ tone = "success" }: { tone?: FrameOptions["tone"] }) {
  return <span style={statusDotStyles(tone)} />;
}

export function HealthPill({
  label,
  ok,
}: {
  label: string;
  ok: boolean;
}) {
  return (
    <Chip tone={ok ? "success" : "danger"} variant="subtle">
      <StatusDot tone={ok ? "success" : "danger"} /> {label}
    </Chip>
  );
}

export function ProductCard({
  title,
  price,
  children,
  style,
}: {
  title: string;
  price: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={{ ...productCardStyles(), ...style }}>
      <div style={{ fontWeight: 700 }}>{title}</div>
      <div style={moneyStyles()}>{price}</div>
      {children}
    </div>
  );
}

export function Money({
  value,
  currency = "USD",
  style,
}: {
  value: number;
  currency?: string;
  style?: CSSProperties;
}) {
  const formatted = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(value);
  return <span style={{ ...moneyStyles(), ...style }}>{formatted}</span>;
}

export function Price({ value, style }: { value: number; style?: CSSProperties }) {
  return <Money value={value} style={style} />;
}

export function SparkBar({ value, tone }: { value: number; tone?: FrameOptions["tone"] }) {
  return <div style={sparkBarStyles(value, tone)} aria-hidden />;
}

export function TrendBadge({
  delta,
  positive,
}: {
  delta: string;
  positive?: boolean;
}) {
  return (
    <Badge tone={positive === false ? "danger" : "success"} variant="subtle">
      {delta}
    </Badge>
  );
}

export function Callout({
  children,
  style,
  ...opts
}: { children?: ReactNode } & FrameOptions & StyleProps) {
  return <aside style={{ ...calloutStyles(opts), ...style }}>{children}</aside>;
}

export function CodeBlock({ code, style }: { code: string; style?: CSSProperties }) {
  return (
    <pre style={{ ...codeBlockStyles(), ...style }}>
      <code>{code}</code>
    </pre>
  );
}

export function LogLine({
  level = "info",
  children,
  style,
}: {
  level?: "info" | "warn" | "error";
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const border =
    level === "error" ? "#B54242" : level === "warn" ? "#916700" : "#4A6FA5";
  return (
    <div style={{ ...logLineStyles(), borderLeftColor: border, ...style }}>
      {children}
    </div>
  );
}

export function Stepper({
  steps,
  current,
  style,
}: {
  steps: string[];
  current: number;
  style?: CSSProperties;
}) {
  return (
    <div style={{ ...stepperStyles(), ...style }}>
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <div key={label} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={stepStyles(state)}>{i + 1}</span>
            <span style={{ fontSize: "0.8125rem", fontWeight: state === "current" ? 700 : 500 }}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function TagList({ tags }: { tags: string[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {tags.map((t) => (
        <Badge key={t} variant="subtle">
          {t}
        </Badge>
      ))}
    </div>
  );
}

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Prev
      </Button>
      <span style={{ fontSize: "0.8125rem" }}>
        {page} / {pages}
      </span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}

export function Banner({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return (
    <div
      role="note"
      style={{
        ...alertStyles({ kind: "info", variant: "solid", tone: "info" }),
        color: "#fff",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function CartLine({
  title,
  price,
  qty,
}: {
  title: string;
  price: string;
  qty: number;
}) {
  return (
    <Frame variant="surface" padding="md" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
      <div>
        <div style={{ fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: "0.8125rem", color: "#766D66" }}>Qty {qty}</div>
      </div>
      <div style={moneyStyles()}>{price}</div>
    </Frame>
  );
}

export function ArticleCard({
  title,
  excerpt,
  style,
}: {
  title: string;
  excerpt: string;
  style?: CSSProperties;
}) {
  return (
    <article style={{ ...productCardStyles(), ...style }}>
      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{title}</h3>
      <p style={{ margin: 0, color: "#766D66", fontSize: "0.9rem" }}>{excerpt}</p>
    </article>
  );
}

export function WidgetKitchenSink() {
  const [tab, setTab] = useState("overview");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button>Primary</Button>
        <Badge tone="warning">Beta</Badge>
        <Avatar initials="FK" tone="primary" />
        <HealthPill label="API" ok />
        <TrendBadge delta="+12.4%" positive />
      </div>
      <Progress value={64} />
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: "overview", label: "Overview" },
          { id: "ops", label: "Ops" },
        ]}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12 }}>
        <MetricCard label="Revenue" value="$48.2k" delta="+8.1%" />
        <MetricCard label="Latency" value="142ms" tone="info">
          <SparkBar value={42} />
        </MetricCard>
        <ProductCard title="Pro plan" price="$29/mo">
          <TagList tags={["SSR", "a11y", "tokens"]} />
        </ProductCard>
      </div>
      <Stepper steps={["Design", "Build", "Ship"]} current={1} />
      <Callout tone="info">Domain widgets sit on framekit surfaces — swap React later via StyleObject.</Callout>
    </div>
  );
}
