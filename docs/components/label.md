---
title: Label
description: The name of a field or a control. A click on it moves to the field or ticks the box.
---

<script setup>
import LabelControls from "./demos/LabelControls.vue";
</script>

<Demo>
  <LabelControls />
</Demo>

Every field has a visible name. Above a text field; beside a checkbox or a switch, after it.
Pressing the label works as pressing the control, and beside a disabled control the label greys
out with it.

**When to use**

- Every [Input](./input.html), [Textarea](./textarea.html), [Select](./select.html),
  [Checkbox](./checkbox.html) and [Switch](./switch.html).

<div class="tips">

::: tip Do
- A short name, in sentence case: «Username», not «USERNAME:».
- Tie it to its control, so a click and a screen reader both find it.
:::

::: danger Don't
- A placeholder or a grey hint in place of a label.
- A label that is a question when the control is a plain value.
:::

</div>

::: details For developers

```ts
import { Label } from "@memento/ui/label";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `for` | `string` | The `id` of the control it names. |
| `class` | | Merged last. |

A `<label>`, 14 px, medium weight. It greys out beside a disabled native input (`peer-disabled:`)
and beside the kit's `Checkbox` and `Switch` (`peer-data-[disabled]:`), when the control comes
first in the same parent; also inside a `group` with `data-disabled="true"`. A double click selects
no text. The kit's `Select` reads `label[for]` and names its combobox with it.

<<< ./demos/LabelControls.vue

:::
