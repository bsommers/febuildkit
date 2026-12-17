# Notes 02: styled layers and distribution (shadcn/ui, Park UI)

## shadcn/ui
- Positioned as "not a component library. It is how you build your component library." Principles: open code, composition, distribution, beautiful defaults, AI-ready. https://ui.shadcn.com/docs
- Distribution is a flat-file schema plus a CLI. It works with any framework. https://ui.shadcn.com/docs/registry
- `registry.json` has `items`, optional `include` (composing several registries), and per-item `type` (`registry:block`, `registry:component`, ...), `dependencies`, `registryDependencies`, `files`. https://ui.shadcn.com/docs/registry/registry-json and https://ui.shadcn.com/docs/registry/registry-item-json
- `components.json` holds style, aliases, and `registries` URL templates (`@ns` namespaces, with headers/params for private registries). https://ui.shadcn.com/docs/components-json.md
- Takeaway for framekit: the open-code model suits domain widget packs, because teams edit the top layer. A registry also avoids a huge npm surface.

## Park UI (Ark + Panda)
- Park UI = Ark UI headless parts + Panda CSS slot recipes. `defineSlotRecipe({ slots: accordionAnatomy.extendWith('itemBody').keys(), base, variants, defaultVariants })`. https://park-ui.com/docs/components/accordion
- `createStyleContext(recipe)` returns `withProvider` (root, passes variant props via context) and `withContext` (parts, apply slot styles). https://deepwiki.com/chakra-ui/park-ui/5.2-component-recipes
- Panda conditions (`_open`, `_checked`, `_disabled`, `_focusVisible`) compile to the `data-*` attributes Ark emits. https://panda-css.com/blog/styling-ark-ui-with-panda-css
- Takeaway: this is the same idea as the framekit "slot to StyleObject" mapping. framekit can supply a `styleSlots(anatomy, state, opts) => Record<part, StyleObject>` function and a `withStyleContext` helper without depending on Panda.

## Fit with framekit today
- `src/core` builds a `StyleObject` from `FrameOptions` (shape, variant, elevation, tone). That is the "recipe" half.
- `src/react` has `Frame`, `Card`, `Chip`, `Divider`, `ThemeRoot`, `FramekitProvider`. These are styled leaves with no behavior.
- A Chakra v3 stub exists. Chakra v3 itself uses Ark/Zag, so Ark-shaped contracts line up with the Chakra adapter.
