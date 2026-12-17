# Notes 01: headless libraries (Radix, React Aria, Base UI, Ark/Zag)

Collected 2026-12-16 via WebSearch. Each claim has its source URL.

## Radix Primitives
- Five principles: accessible, functional, interoperable, composable, customizable. https://github.com/radix-ui/primitives/blob/main/philosophy.md
- Composable means "1-to-1": one part renders one DOM element, and refs and handlers pass straight through. Same source.
- `asChild` skips the default element and clones the child with Radix's props. The child must spread props and forward its ref. https://www.radix-ui.com/primitives/docs/guides/composition
- `Slot` merges props, refs and handlers onto one child. The child's handler runs first. `Slot.Slottable` picks the target when there are several children. https://www.radix-ui.com/primitives/docs/utilities/slot
- Accessibility follows WAI-ARIA APG. It covers focus management and keyboard navigation. https://www.radix-ui.com/primitives/docs/overview/accessibility
- Takeaway: part-per-element anatomy plus a Slot-style merge is the lowest-friction way to compose with a StyleObject.

## React Aria (Adobe)
- Three layers: state hook (React Stately, platform independent), behavior hook (React Aria, DOM/ARIA/i18n), component (design system). https://github.com/adobe/react-spectrum/blob/main/packages/dev/docs/pages/architecture.mdx
- Hooks return DOM props, for example `useButton(props, ref)` returns `buttonProps`. React Aria Components is built on the hooks. Start with components and drop to hooks when you need full DOM control. https://react-aria.adobe.com/hooks
- Collections: an immutable ordered `Collection` of `Node`s. It is built from JSX (`useCollection`) or from data, and `useListState`/`useTreeState` consume it. https://reactspectrum.blob.core.windows.net/reactspectrum/b5c7cefc9ef8176ea59053549a610e4a32937325/docs/react-stately/Collection.html
- Takeaway: copy the state/behavior split and the Collection abstraction. These matter most for select, listbox, combobox, tree and grid.

## Base UI (MUI)
- v1.0.0 went stable on 2025-12-11 with 35 unstyled components, in package `@base-ui/react`. https://base-ui.com/react/overview/releases/v1-0-0 and https://base-ui.com/react/overview/releases
- Uses a `render` prop (element or function `(props, state) => element`) instead of `asChild`. https://base-ui.com/react/handbook/composition
- Merge rules: classNames are concatenated, styles are merged (the render element wins), handlers are chained, refs are all kept. `event.preventBaseUIHandler()` stops later handlers. Same source.
- `useRender` and `mergeProps` are public utilities. `render` for polymorphism is risky: `type="button"` is only valid on `<button>`, hence a `nativeButton` prop. https://base-ui.com/react/utils/use-render
- Takeaway: a `render` prop that receives `state` is the best fit for a StyleObject system, because the style function can take the state.

## Ark UI / Zag.js
- Ark UI is built on Zag.js finite-state machines. Framework adapters (React/Solid/Vue/Svelte) only bind reactivity and DOM. https://ark-ui.com/docs/overview/about
- File anatomy per component: `*.machine.ts` (`createMachine`), `*.connect.ts` (`connect(service, normalizeProps)` returns `getXProps()`), `use-*.ts`, then Root/context/parts. https://tangled.org/willkle.in/puzzleui/blob/main/ARCHITECTURE.md and https://ark-ui.com/docs/guides/custom-machine
- Minimal flow: `useMachine(machine, props)`, then `connect(service, normalizeProps)`, then `<button {...api.getButtonProps()}/>`. https://zagjs.com/guides/building-machines
- `createAnatomy('counter').parts(...)` gives `data-scope`/`data-part` attrs. State is exposed as `data-state` (open, closed, checked, ...) and `data-disabled`. https://ark-ui.com/docs/guides/custom-machine and https://panda-css.com/blog/styling-ark-ui-with-panda-css
- Zag catalogue (React): accordion, carousel, checkbox, clipboard, collapsible, color-picker, combobox, date-input/picker, dialog, drawer, editable, file-upload, floating-panel, listbox, menu, navigation-menu, number/pin/password input, pagination, popover, progress, qr-code, radio, rating, scroll-area, segmented-control, select, signature-pad, slider, splitter, steps, switch, tabs, tags-input, timer, toast, toggle(-group), tooltip, tour, tree-view. https://zagjs.com/llms.txt
- Date picker uses `@internationalized/date` (single/multiple/range, presets, locale/timezone). https://zagjs.com/components/date-picker
- File upload handles UI/state only, not the transfer. https://zagjs.com/components/file-upload
- Takeaway: Ark/Zag is the best contract for framework-neutral behavior. `connect()` returning prop getters is the portable seam.

## Comparison

| Axis | Radix | React Aria | Base UI | Ark/Zag |
| --- | --- | --- | --- | --- |
| Behavior location | React internals | Hooks (+Stately) | React internals | Framework-free machines |
| Composition | `asChild`/Slot | hooks and context | `render` prop | `asChild` + `mergeProps` |
| Multi-framework | no | no (RN partial via Stately) | no | yes |
| Styling hook | data attrs | render props/data attrs | `state` in render fn, data attrs | `data-scope`/`data-part`/`data-state` |
| Collections/grids | limited | strongest | medium | medium (`collection`) |
