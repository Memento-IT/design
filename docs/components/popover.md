---
title: Popover
description: A small panel that opens from a button, next to it, for a detail or a quick change, without leaving the page.
---

<script setup>
import PopoverDetails from "./demos/PopoverDetails.vue";
import PopoverForm from "./demos/PopoverForm.vue";
</script>

<Demo center>
  <PopoverDetails />
</Demo>

A press on the button opens the panel beside it; a press outside, Escape or moving on with Tab
closes it. The rest of the page stays live.

**When to use**

- A few more words or a link about one thing on the page.
- A quick change of one value, without opening a whole dialog.

<div class="tips">

::: tip Do
- Keep it short: one idea, at most one small form.
- Open it from a button that says what is inside.
:::

::: danger Don't
- A step the reader must finish: use a [Dialog](./dialog.html).
- A label on hover: that is a [Tooltip](./tooltip.html). A list of actions: a
  [Dropdown menu](./dropdown-menu.html).
:::

</div>

## A quick change

<Demo center>
  <PopoverForm />
</Demo>

The focus goes into the panel when it opens and back to the button when it closes.

::: details For developers

```ts
import { Popover, PopoverContent, PopoverTrigger } from "@memento/ui/popover";
```

| Part | Prop | Type | What it does |
| --- | --- | --- | --- |
| `Popover` | `v-model:open` | `boolean` | The state; without it the popover keeps its own. |
| | `default-open` | `boolean` | Where an unbound one starts. |
| `PopoverTrigger` | `as` / `as-child` | | A `<button>` by default; `as-child` lends the behaviour to a `Button`. |
| `PopoverContent` | `side` | `top` · `right` · `bottom` · `left` | Default `bottom`; flips when there is no room. |
| | `align` | `start` · `center` · `end` | Default `center`. |
| | `side-offset` / `align-offset` | `number` | Default 4 / 0 px. |
| | `collision-padding` | `number` | Room kept from the viewport's edge. |
| | `class` | | The panel (`w-72` and `p-4` by default). |

`PopoverContent` emits `openAutoFocus` and `closeAutoFocus` (cancelable). The panel is non-modal:
the focus leaving it closes it; Escape closes it without closing the dialog or sheet it was opened
from. Placed by `useFloating`, stacked on the `--z-overlay` band through OpenVue's `zIndex`.

<<< ./demos/PopoverDetails.vue

<<< ./demos/PopoverForm.vue

:::
