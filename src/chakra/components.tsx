import {
  createElement,
  forwardRef,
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
import { fkFrameRecipe } from "./recipe.js";

/** Registered recipe key expected by Chakra `useRecipe({ key: "fkFrame" })`. */
export const FK_FRAME_RECIPE_KEY = "fkFrame";

export { fkFrameRecipe };

type FrameProps = FrameOptions & {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  css?: CSSProperties;
};

export const Frame = forwardRef<HTMLElement, FrameProps>(function Frame(
  props,
  ref,
) {
  const {
    as = "div",
    className,
    style,
    css,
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
    children,
    ...rest
  } = props;
  const options: FrameOptions = {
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
  };
  const computed = frameStyles(options);
  return createElement(
    as,
    {
      ...rest,
      ref,
      className: [frameClassName(options), className].filter(Boolean).join(" "),
      style: { ...computed, ...css, ...style },
      "data-recipe": FK_FRAME_RECIPE_KEY,
    },
    children,
  );
});

/** Puzzle piece: a Frame with `shape="puzzle"`; see core `puzzleMask`. */
export const PuzzlePiece = forwardRef<HTMLElement, FrameProps>(
  function PuzzlePiece(props, ref) {
    return <Frame ref={ref} {...props} shape="puzzle" />;
  },
);

export const Card = forwardRef<HTMLDivElement, FrameProps>(function Card(
  props,
  ref,
) {
  const { variant, radius, padding, ...rest } = props;
  return (
    <Frame
      ref={ref as React.Ref<HTMLElement>}
      variant={variant === undefined ? "elevated" : variant}
      radius={radius === undefined ? "lg" : radius}
      padding={padding === undefined ? "lg" : padding}
      {...rest}
    />
  );
});

export const Chip = forwardRef<HTMLSpanElement, FrameProps>(function Chip(
  props,
  ref,
) {
  const { as, shape, variant, padding, style, ...rest } = props;
  return (
    <Frame
      ref={ref as React.Ref<HTMLElement>}
      as={as ?? "span"}
      shape={shape === undefined ? "pill" : shape}
      variant={variant === undefined ? "subtle" : variant}
      padding={padding === undefined ? "2px 10px" : padding}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.8125rem",
        fontWeight: 500,
        lineHeight: 1.5,
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    />
  );
});

export type DividerProps = DividerOptions & {
  label?: ReactNode;
  className?: string;
  style?: CSSProperties;
  css?: CSSProperties;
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
      css,
      ...rest
    } = props;
    const opts: DividerOptions = { variant, tone, thickness, orientation };
    const lineStyle = dividerLineStyles(opts);

    if (!label) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={["fk-divider", className].filter(Boolean).join(" ")}
          style={{ ...lineStyle, ...css, ...style }}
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
        style={{ ...dividerLabelledStyles(orientation), ...css, ...style }}
        {...rest}
      >
        <span aria-hidden style={lineStyle} />
        <span style={dividerLabelStyle}>{label}</span>
        <span aria-hidden style={lineStyle} />
      </div>
    );
  },
);
