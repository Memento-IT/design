---
title: Sonner (toasts)
description: A short message in the corner that confirms what the reader just did, then goes away.
---

<script setup>
import SonnerKinds from "./demos/SonnerKinds.vue";
import SonnerAction from "./demos/SonnerAction.vue";
</script>

<Demo center>
  <SonnerKinds />
</Demo>

Press a button: the message slides in at the bottom of the screen and leaves by itself after a
few seconds. Several stack; hovering them opens the stack.

**When to use**

- To confirm an action the reader took, when the page itself does not show the change.
- To say that something done in the background has finished or failed.
- Not for something the reader must read or act on: put it on the page ([Callout](./callout.html))
  or ask ([Alert dialog](./alert-dialog.html)).

<div class="tips">

::: tip Do
- A few words: what happened, to what. «Changes saved».
- Offer «Undo» instead of asking first, when the action can be undone.
:::

::: danger Don't
- A toast for every save on a page that already shows it saved.
- Put the only copy of an error in a toast: it is gone before it is read.
:::

</div>

## With an action, and for work under way

<Demo center>
  <SonnerAction />
</Demo>

A toast can carry one action («Undo»). For work that takes a moment, it shows a spinner, then
turns into the result.

::: details For developers

```ts
import { Toaster, toast } from "@memento/ui/sonner";
```

`toast` is vue-sonner's, re-exported, so the app needs no vue-sonner of its own.

Mount one `<Toaster />` in the app's root (this site mounts it in its layout), then call `toast()`
anywhere. `Toaster` takes vue-sonner's `ToasterProps`:

| Prop | Type | What it does |
| --- | --- | --- |
| `position` | `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right` | Where the stack sits. Default `bottom-right`. |
| `theme` | `light` · `dark` · `system` | Default: follows `.dark` on `<html>` (the kit's `useTheme`). |
| `closeButton` | `boolean` | A close button on every toast, in its top-right corner. |
| `duration` | `number` | ms before a toast leaves. Default 4000. |
| `expand` | `boolean` | Shows the stack open instead of on hover. |
| `visibleToasts` | `number` | How many show at once. Default 3. |
| `richColors` | `boolean` | Leave off: tinted toasts break the colour rule. |

The kit's Toaster draws the toasts on the popover surface with the kit's font, border and radius,
on the toast layer of the stacking scale, and gives each kind a lucide icon and a ghost close
button. The icons follow the colour rule: an error's is red, a warning's orange, info and loading
blue, and a success's grey, like everything that is fine.
`toast.success`, `.info`, `.warning`, `.error`, `.promise` and `toast(message, { description,
action })` are vue-sonner's own.

<<< ./demos/SonnerKinds.vue

<<< ./demos/SonnerAction.vue

:::
