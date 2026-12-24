# Headless behavior layer

`src/headless/` holds framework-agnostic prop-bag builders inspired by
[Zag.js](https://zagjs.com) / [Ark UI](https://ark-ui.com): `getDialogProps`
(plus `getFocusTrapIndex`), `getTabsProps` (with horizontal/vertical arrow-key
roving, Home/End, disabled skipping, automatic/manual activation),
`getComboboxProps` (with ArrowUp/ArrowDown/Home/End/Enter/Escape navigation
and option click/hover handlers), and `createControllableState`.
They return plain objects (aria-*, role, ids, handlers) and have no runtime deps.

React wrappers live in `src/react/useHeadless.ts` (`useControllableState`,
`useDialog`, `useTabs`, `useCombobox`). `Dialog` and `Tabs` in `src/react/widgets.tsx` use them.

## Limits
- Full DOM focus trapping and focus restore for non-native overlays are delegated to consumers (use native `<dialog showModal()>`, wire `getFocusTrapIndex`, or swap in `@ark-ui/*`).

## Swapping in @ark-ui/react later
`@ark-ui/react` is an *optional* peer, never a dependency. To adopt it:
1. `npm i @ark-ui/react` in the consuming app (docs: https://ark-ui.com/docs/components/dialog,
   https://ark-ui.com/docs/components/tabs, https://ark-ui.com/docs/components/combobox).
2. Replace the body of `Dialog`/`Tabs` with `Dialog.Root`/`Tabs.Root` etc., mapping
   `open`/`onOpenChange` and `value`/`onValueChange` (same names as our options),
   keeping our `*Styles()` helpers on the parts via `style`.
3. Delete the matching `useDialog`/`useTabs` usage; public widget props stay unchanged.
