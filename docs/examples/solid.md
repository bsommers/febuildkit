# Solid usage (adapter stub)

```tsx
import { createSignal } from "solid-js";
import { buttonStyles, toSolidStyle, getDialogProps } from "@bsommers/framekit/solid";

export function Example() {
  const [open, setOpen] = createSignal(false);
  const dialog = () =>
    getDialogProps({
      open: open(),
      titleId: "dlg-title",
      onOpenChange: (d) => setOpen(d.open),
    });
  return (
    <>
      <button style={toSolidStyle(buttonStyles({ tone: "primary" }))} {...dialog().trigger}>
        Open
      </button>
      <div {...dialog().backdrop} />
      <div {...dialog().content}>
        <h2 {...dialog().title} id="dlg-title">
          Hello
        </h2>
        <button {...dialog().closeButton}>Close</button>
      </div>
    </>
  );
}
```

Prefer `@ark-ui/solid` when you need focus trap / inert; keep framekit for surfaces.
