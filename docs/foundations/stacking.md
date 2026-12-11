---
title: Stacking
description: One scale says what is drawn over what, from the top bar to a toast.
---

<script setup>
import StackingLayers from "./demos/StackingLayers.vue";
</script>

<Demo center>
  <StackingLayers />
</Demo>

Open the dialog, then its select, its menu and the tooltip on «Save»: each opens above the
dialog it came from, and a toast would go above them all. The order is fixed, so no screen has to
work it out.

| Layer | What | Value |
| --- | --- | --- |
| Page | A sticky header, a panel over a map: anything inside the page | under 30 |
| `--z-bar` | The top bar | 30 |
| `--z-tabbar` | The phone's tab bar | 40 |
| `--z-modal` | Dialogs and sheets, with their backdrop | 50 |
| `--z-overlay` | Menus, selects and popovers, above the dialog they open from | 60 |
| `--z-tooltip` | Tooltips | 70 |
| `--z-toast` | Toasts | 80 |

::: danger Don't
Give an overlay a number of its own (a bare `z-50`). Use the scale's name.
:::

::: details For developers

Use the tokens as Tailwind's arbitrary values: `z-(--z-modal)`, `z-(--z-bar)`. OpenVue stacks its
own overlays (dialog masks, selects, popovers) from the numbers given when it is installed, and
adds 2 per overlay of a kind already open, so a dialog opened from a dialog goes above it. Give it
the same numbers as the scale:

```ts
app.use(OpenVue, { unstyled: true, ripple: false, zIndex: { modal: 50, overlay: 60, menu: 60, tooltip: 70 } });
```

Anything that floats is placed by `useFloating` (`@memento/ui`, on Floating UI): it opens on the
side asked for and flips when there is no room.

<<< ./demos/StackingLayers.vue

:::
