/**
 * Documented optional peer descriptors for Ark UI / Zag.js behavior layers.
 *
 * Apps that need full focus trapping, portal layering, or IME-safe combobox
 * machines can install the matching `@ark-ui/*` package while keeping framekit
 * `StyleObject` helpers for look.
 */
export const ARK_UI_PEERS = {
  react: {
    package: "@ark-ui/react",
    repository: "https://github.com/chakra-ui/ark",
    note: "Optional. Swap Dialog/Tabs/Combobox bodies to Ark parts; keep *Styles() helpers.",
  },
  vue: {
    package: "@ark-ui/vue",
    repository: "https://github.com/chakra-ui/ark",
    note: "Optional. Bind framekit toVueStyle() onto Ark Vue parts.",
  },
  solid: {
    package: "@ark-ui/solid",
    repository: "https://github.com/chakra-ui/ark",
    note: "Optional. Bind framekit toSolidStyle() onto Ark Solid parts.",
  },
} as const;
