---
title: Checkbox
description: A box to tick, for a choice that is on or off, or for picking several things from a list.
---

<script setup>
import CheckboxStates from "./demos/CheckboxStates.vue";
import CheckboxGroup from "./demos/CheckboxGroup.vue";
</script>

<Demo>
  <CheckboxStates />
</Demo>

A small box with its label to the right. Pressing the label ticks it too. A ticked box is blue: it
is something the reader set.

**When to use**

- An option in a form, saved with the form's button.
- Picking several rows of a list.

<div class="tips">

::: tip Do
- Always a label beside it, saying what a tick means.
- A [Switch](./switch.html) instead when the change takes effect at once.
:::

::: danger Don't
- A negative label («Don't send reports»): the reader has to think twice.
- A checkbox for one choice out of several. That is a [Select](./select.html).
:::

</div>

## Some of a group

<Demo>
  <CheckboxGroup />
</Demo>

A box that stands for a group shows a dash when only some of the group are picked. Pressing it
picks them all.

::: details For developers

```ts
import { Checkbox } from "@memento/ui/checkbox";
import { Label } from "@memento/ui/label";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `boolean \| "indeterminate" \| null` | The state. Emits `true` or `false` (indeterminate turns on). |
| `default-value` | `boolean \| "indeterminate"` | Where it starts when not bound. |
| `disabled` | `boolean` | Greyed, not pressable. |
| `required` | `boolean` | Required in a form. |
| `invalid` | `boolean` | Sets `aria-invalid` on the input, which draws the red edge. |
| `name`, `value` | `string` | What a form submits when ticked (`value` defaults to `on`). |
| `id` | `string` | On the native input, so `<Label for>` ticks it. |
| `class` | | Merged last. |

| Event | Payload |
| --- | --- |
| `update:modelValue` | `boolean` |

The default slot replaces the tick (`{ modelValue, state }`). Other attributes (`aria-*`,
`data-testid`) go on the native input. The box has `peer` and `data-disabled`, so a `Label` after it
greys out with it.

<<< ./demos/CheckboxStates.vue

<<< ./demos/CheckboxGroup.vue

:::
