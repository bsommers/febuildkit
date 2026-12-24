import type { StyleObject } from "./types.js";

export type ShapeKind = "radius" | "clip" | "mask";

export interface ShapeDefinition {
  kind: ShapeKind;
  description: string;
  style: StyleObject;
}

const R = "var(--fk-radius, 8px)";
const C = "var(--fk-cut, 12px)";

function clip(points: string): StyleObject {
  return {
    clipPath: `polygon(${points})`,
    borderRadius: "0px",
  };
}

const ticketMask = [
  `radial-gradient(circle at 0 50%, transparent ${C}, #000 calc(${C} + 0.5px))`,
  `radial-gradient(circle at 100% 50%, transparent ${C}, #000 calc(${C} + 0.5px))`,
].join(", ");

export const shapes = {
  square: {
    kind: "radius",
    description: "Sharp corners",
    style: { borderRadius: "0px" },
  },
  rounded: {
    kind: "radius",
    description: "Token radius",
    style: { borderRadius: R },
  },
  pill: {
    kind: "radius",
    description: "Capsule",
    style: { borderRadius: "9999px" },
  },
  oval: {
    kind: "radius",
    description: "Elliptical",
    style: { borderRadius: "50%" },
  },
  circle: {
    kind: "radius",
    description: "Circle",
    style: { borderRadius: "50%", aspectRatio: "1 / 1" },
  },
  squircle: {
    kind: "radius",
    description: "Superellipse-ish",
    style: { borderRadius: `calc(${R} * 2.5)`, cornerShape: "squircle" },
  },
  leaf: {
    kind: "radius",
    description: "Organic leaf",
    style: { borderRadius: `calc(${R} * 3) 0px` },
  },
  tab: {
    kind: "radius",
    description: "Top-rounded tab",
    style: { borderRadius: `${R} ${R} 0px 0px` },
  },
  blob: {
    kind: "radius",
    description: "Organic blob",
    style: {
      borderRadius: "30% 70% 70% 30% / 30% 30% 70% 70%",
    },
  },
  ticket: {
    kind: "mask",
    description: "Notched ticket",
    style: {
      borderRadius: R,
      maskImage: ticketMask,
      maskSize: "51% 100%",
      maskPosition: "left center, right center",
      maskRepeat: "no-repeat",
      WebkitMaskImage: ticketMask,
      WebkitMaskSize: "51% 100%",
      WebkitMaskPosition: "left center, right center",
      WebkitMaskRepeat: "no-repeat",
    },
  },
  // Placeholder: the real mask depends on `edges`, so frameStyles overlays
  // puzzleMask(edges) when shape === "puzzle" (see core/puzzle.ts).
  puzzle: {
    kind: "mask",
    description: "Jigsaw piece (edges via puzzleMask)",
    style: { borderRadius: "0px" },
  },
  chamfer: {
    kind: "clip",
    description: "Chamfered corners",
    style: clip(
      `${C} 0, calc(100% - ${C}) 0, 100% ${C}, 100% calc(100% - ${C}), calc(100% - ${C}) 100%, ${C} 100%, 0 calc(100% - ${C}), 0 ${C}`,
    ),
  },
  notched: {
    kind: "clip",
    description: "Top-right notch",
    style: clip(`0 0, calc(100% - ${C}) 0, 100% ${C}, 100% 100%, 0 100%`),
  },
  hexagon: {
    kind: "clip",
    description: "Hexagon",
    style: clip(
      `${C} 0, calc(100% - ${C}) 0, 100% 50%, calc(100% - ${C}) 100%, ${C} 100%, 0 50%`,
    ),
  },
  diamond: {
    kind: "clip",
    description: "Diamond (ignores cut)",
    style: clip("50% 0, 100% 50%, 50% 100%, 0 50%"),
  },
  parallelogram: {
    kind: "clip",
    description: "Parallelogram",
    style: clip(`${C} 0, 100% 0, calc(100% - ${C}) 100%, 0 100%`),
  },
  chevron: {
    kind: "clip",
    description: "Chevron / breadcrumb",
    style: clip(
      `0 0, calc(100% - ${C}) 0, 100% 50%, calc(100% - ${C}) 100%, 0 100%, ${C} 50%`,
    ),
  },
} as const satisfies Record<string, ShapeDefinition>;

export type ShapeName = keyof typeof shapes;
export const shapeNames = Object.keys(shapes) as ShapeName[];
