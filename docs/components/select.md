---
title: Select
description: A choice of one from a list that opens under the field, drawn and worked like the rest of the kit.
---

<script setup>
import SelectBasic from "./demos/SelectBasic.vue";
import SelectRich from "./demos/SelectRich.vue";
</script>

<Demo>
  <SelectBasic />
</Demo>

The field shows the choice; a press opens the list under it (or above, when there is no room).
The keyboard works as in a native list: arrows, Enter, and typing the first letters.

**When to use**

- One choice from a short list, in a form or a toolbar.
- Choices that need a mark or an icon beside their text.
- A plain filter, or a form where the phone's own picker matters more:
  [Native select](./native-select.html).
- Several choices from the list: [Multi-select](./multi-select.html).

<div class="tips">

::: tip Do
- A [Label](./label.html) above it, and a placeholder that says what to pick.
- Keep a choice the reader cannot take in the list, greyed, when knowing it exists helps.
:::

::: danger Don't
- A list long enough to scroll through: give the reader a search.
- Two choices: a [Switch](./switch.html) or a [Checkbox](./checkbox.html) says it in one press.
:::

</div>

## Marks, sizes and states

<Demo>
  <SelectRich />
</Demo>

Each choice can carry a mark before its text. An optional choice, such as a filter, can be emptied with a cross. A small size sits in toolbars; a wrong choice is red; disabled, it is greyed. On a phone every select is a field's height.

::: details For developers

```ts
import { Select, type SelectOption } from "@memento/ui/select";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `SelectOption<T>[]` | `{ value, label, disabled? }`, `T` a `string` or a `number`. |
| `v-model` | `T \| null` | The picked value; `null` once a clearable select is emptied. |
| `default-value` | `T` | Where an unbound select starts. |
| `placeholder` | `string` | Shown while nothing is picked. |
| `size` | `sm` · `default` | 28 or 32 px tall; 44 px on a coarse pointer, with 16 px text on a phone, whatever the size. |
| `clearable` | `boolean` | A ✕ while something is picked, which empties it. Delete or Backspace on the closed box does the same. |
| `clear-label` | `string` | The ✕'s name. By default the app's OpenVue locale (`clear`), else «Clear». |
| `invalid` | `boolean` | Sets `aria-invalid` on the combobox, which draws the error state. |
| `disabled` / `required` / `name` | | As on a form control. |
| `id` | `string` | On the combobox, so a `<Label for>` names it. |
| `class` | | On the trigger (its width: `w-fit` by default). |

| Slot | Scope | What it draws |
| --- | --- | --- |
| `option` | `{ option, selected }` | An option's content in the list, instead of its label. |

Emits `update:modelValue`. `aria-*` and `data-*` attributes go on the combobox, the rest on the
trigger box. Escape with the list open closes it and is marked handled, so a dialog around stays
open; on a closed select it is left to the dialog (which closes) or to the app's own Escape. In a
box wider than its text (`class="w-full"`) the ✕ and the chevron sit together at the end. Built on OpenVue's Select, unstyled; the list is placed by `useFloating`, at least as
wide as the trigger.

<<< ./demos/SelectBasic.vue

<<< ./demos/SelectRich.vue

:::
