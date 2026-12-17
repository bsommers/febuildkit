import {
  createElement,
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import {
  dividerLabelStyle,
  dividerLabelledStyles,
  dividerLineStyles,
  frameClassName,
  frameStyles,
  type DividerOptions,
  type FrameOptions,
} from "../core/index.js";
import { useFramekit } from "./context.js";

type PolymorphicProps<E extends ElementType> = FrameOptions & {
  as?: E;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<E>, keyof FrameOptions | "as" | "className" | "style" | "children">;

function definedProps(options: FrameOptions): FrameOptions {
  const out: FrameOptions = {};
  for (const [k, v] of Object.entries(options)) {
    if (v !== undefined) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const Frame = forwardRef(function Frame<E extends ElementType = "div">(
  props: PolymorphicProps<E>,
  ref: React.Ref<Element>,
) {
  const {
    as,
    className,
    style,
    shape,
    variant,
    tone,
    elevation,
    radius,
    padding,
    cut,
    borderWidth,
    interactive,
    edges,
    ...rest
  } = props;
  const ctx = useFramekit();
  const options: FrameOptions = {
    ...ctx.defaults,
    ...definedProps({
      shape,
      variant,
      tone,
      elevation,
      radius,
      padding,
      cut,
      borderWidth,
      interactive,
      edges,
    }),
  };
  const Tag = (as ?? "div") as ElementType;
  return createElement(Tag, {
    ...rest,
    ref,
    className: [frameClassName(options), className].filter(Boolean).join(" "),
    style: { ...frameStyles(options, ctx.tones), ...style },
  });
}) as <E extends ElementType = "div">(
  props: PolymorphicProps<E> & { ref?: React.Ref<Element> },
) => React.ReactElement | null;

/**
 * Puzzle piece: a Frame with `shape="puzzle"`. `edges` is `[top, right, bottom, left]`,
 * each `"tab" | "blank" | "flat"` (anything else becomes `"flat"`).
 */
export const PuzzlePiece = forwardRef(function PuzzlePiece(
  props: Omit<PolymorphicProps<"div">, "shape"> & { edges?: FrameOptions["edges"] },
  ref: React.Ref<HTMLDivElement>,
) {
  return <Frame ref={ref} {...props} shape="puzzle" />;
});

export const Card = forwardRef(function Card(
  props: PolymorphicProps<"div">,
  ref: React.Ref<HTMLDivElement>,
) {
  const { variant, radius, padding, ...rest } = props;
  return (
    <Frame
      ref={ref}
      variant={variant === undefined ? "elevated" : variant}
      radius={radius === undefined ? "lg" : radius}
      padding={padding === undefined ? "lg" : padding}
      {...rest}
    />
  );
});

const chipBase: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontSize: "0.8125rem",
  fontWeight: 500,
  lineHeight: 1.5,
  whiteSpace: "nowrap",
};

export const Chip = forwardRef(function Chip(
  props: PolymorphicProps<"span">,
  ref: React.Ref<HTMLSpanElement>,
) {
  const { as, shape, variant, padding, style, ...rest } = props;
  return (
    <Frame
      ref={ref}
      as={(as ?? "span") as "span"}
      shape={shape === undefined ? "pill" : shape}
      variant={variant === undefined ? "subtle" : variant}
      padding={padding === undefined ? "2px 10px" : padding}
      style={{ ...chipBase, ...style }}
      {...rest}
    />
  );
});

export type DividerProps = DividerOptions &
  Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
    label?: ReactNode;
  };

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  function Divider(props, ref) {
    const {
      variant,
      tone,
      thickness,
      orientation = "horizontal",
      label,
      className,
      style,
      ...rest
    } = props;
    const ctx = useFramekit();
    const opts: DividerOptions = { variant, tone, thickness, orientation };
    const lineStyle = dividerLineStyles(opts, ctx.tones);

    if (!label) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={["fk-divider", className].filter(Boolean).join(" ")}
          style={{ ...lineStyle, ...style }}
          {...rest}
        />
      );
    }

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        className={["fk-divider", className].filter(Boolean).join(" ")}
        style={{ ...dividerLabelledStyles(orientation), ...style }}
        {...rest}
      >
        <span aria-hidden style={lineStyle} />
        <span style={dividerLabelStyle}>{label}</span>
        <span aria-hidden style={lineStyle} />
      </div>
    );
  },
);
