# Vue usage (adapter stub)

```vue
<script setup lang="ts">
import { buttonStyles, toVueStyle, getDialogProps } from "@bsommers/framekit/vue";
import { ref, computed } from "vue";

const open = ref(false);
const btn = toVueStyle(buttonStyles({ tone: "primary" }));
const dialog = computed(() =>
  getDialogProps({
    open: open.value,
    titleId: "dlg-title",
    onOpenChange: (d) => {
      open.value = d.open;
    },
  }),
);
</script>

<template>
  <button :style="btn" v-bind="dialog.trigger">Open</button>
  <div v-bind="dialog.backdrop" />
  <div v-bind="dialog.content">
    <h2 v-bind="dialog.title" id="dlg-title">Hello</h2>
    <button v-bind="dialog.closeButton">Close</button>
  </div>
</template>
```

For production dialogs, prefer `@ark-ui/vue` + the same `buttonStyles` / frame tokens.
