import { gisTheme, type FramekitTheme } from "../core/index.js";

/** Map a FramekitTheme into Chakra-ish token bags (assumption Q5). */
export function toChakraThemeConfig(theme: FramekitTheme = gisTheme) {
  const primary = theme.tones.primary ?? theme.tones.neutral;
  return {
    tokens: {
      colors: {
        gis: {
          primary: {
            solid: { value: primary.solid },
            fg: { value: primary.fg },
            border: { value: primary.border },
          },
        },
      },
      radii: {
        card: { value: theme.radii.card },
        pill: { value: theme.radii.pill },
      },
    },
    semanticTokens: {
      colors: {
        "gis-primary-solid": { value: primary.solid },
      },
    },
  };
}

export const gisChakraConfig = toChakraThemeConfig(gisTheme);
