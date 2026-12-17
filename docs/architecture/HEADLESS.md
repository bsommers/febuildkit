# Headless behavior layer

`src/headless/` holds framework-agnostic prop-bag builders inspired by
[Zag.js](https://zagjs.com) / [Ark UI](https://ark-ui.com): `getDialogProps`,
`getTabsProps`, `getComboboxProps` (minimal) and `createControllableState`.
They return plain objects (aria-*, role, ids, handlers) and have no runtime deps.

React wrappers live in `src/react/useHeadless.ts` (`useControllableState`,
`useDialog`, `useTabs`). `Dialog` and `Tabs` in `src/react/widgets.tsx` use them.

## Limits
- No focus trap or focus restore (see comments in `dialog.ts`).
- Tabs has no arrow-key roving; combobox keyboard nav is a stub.

## Swapping in @ark-ui/react later
`@ark-ui/react` is an *optional* peer, never a dependency. To adopt it:
1. `npm i @ark-ui/react` in the consuming app (docs: https://ark-ui.com/docs/components/dialog,
   https://ark-ui.com/docs/components/tabs, https://ark-ui.com/docs/components/combobox).
2. Replace the body of `Dialog`/`Tabs` with `Dialog.Root`/`Tabs.Root` etc., mapping
   `open`/`onOpenChange` and `value`/`onValueChange` (same names as our options),
   keeping our `*Styles()` helpers on the parts via `style`.
3. Delete the matching `useDialog`/`useTabs` usage; public widget props stay unchanged.
