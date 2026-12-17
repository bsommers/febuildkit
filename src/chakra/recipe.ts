/**
 * Chakra v3 recipe for fkFrame (OPEN-QUESTIONS Q5 — assumption).
 * Works without a live Chakra peer by exporting a plain recipe object
 * that `useRecipe({ key: "fkFrame" })` can register.
 */
export const fkFrameRecipe = {
  className: "fk-frame",
  base: {
    boxSizing: "border-box",
    borderStyle: "solid",
    borderWidth: "var(--fk-border-width, 1px)",
    borderColor: "transparent",
    boxShadow:
      "var(--fk-variant-shadow, 0 0 #0000), var(--fk-elevation-shadow, 0 0 #0000)",
    transitionProperty:
      "box-shadow, transform, background-color, border-color, color",
    transitionDuration: "160ms",
    transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)",
  },
  variants: {
    interactive: {
      true: {
        cursor: "pointer",
        _hover: { transform: "translateY(-2px)" },
      },
    },
  },
};

export type FkFrameRecipe = typeof fkFrameRecipe;
