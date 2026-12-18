---
title: Radio group
description: One choice out of a few, all in sight, each with a line saying what it means.
---

<script setup>
import RadioGroupSchedule from "./demos/RadioGroupSchedule.vue";
import RadioGroupStates from "./demos/RadioGroupStates.vue";
</script>

<Demo>
  <RadioGroupSchedule />
</Demo>

A column of round buttons, each with its label and, in grey under it, what it means. Picking one
fills it with a blue dot and empties the others. The whole line is pressable; the arrow keys move
from one to the next.

**When to use**

- A form's question with two to five answers, read before one is picked.
- Answers that each need a line of explanation.

<div class="tips">

::: tip Do
- Name the group with a question or a label above it: «Backup schedule».
- Pick the usual answer in advance, unless the reader must think about it.
:::

::: danger Don't
- A radio group for something that acts at once, such as a filter: that is a
  [Segmented control](./segmented-control.html).
- More than five answers: a [Select](./select.html) holds them.
:::

</div>

## Radio group, segmented control or select

- **Radio group**: two to five answers to a form's question, saved with the form, or answers that
  need a line under them.
- **[Segmented control](./segmented-control.html)**: switching a view or a filter, which changes at
  once; a word or two for each option.
- **[Select](./select.html)**: many answers, or a form short of room.

## In a row, disabled and wrong

<Demo>
  <RadioGroupStates />
</Demo>

Short answers can sit in a row. An answer that cannot be picked is greyed. When the form needs an
answer and has none, the circles' edges turn red and the reason is under them.

::: details For developers

```ts
import { RadioGroup, type RadioOption } from "@memento/ui/radio-group";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `RadioOption<T>[]` | `{ value, label, description?, disabled? }`, `T` a `string` or a `number`. |
| `v-model` | `T \| null` | The picked value. |
| `default-value` | `T` | Where an unbound group starts. |
| `name` | `string` | The inputs' `name`, for a form; one is made when none is given. |
| `orientation` | `vertical` · `horizontal` | A column (the default) or a row that wraps. |
| `disabled` | `boolean` | Every answer greyed. |
| `invalid` | `boolean` | `aria-invalid` on the group, the circles' edges red. |
| `required` | `boolean` | `aria-required` on the group, `required` on every input. |
| `class` | | On the group. |

| Slot | Scope | What it draws |
| --- | --- | --- |
| `option` | `{ option, checked }` | An answer's label and description. |

Emits `update:modelValue`. Other attributes (`aria-label`, `aria-labelledby`, `aria-describedby`)
go on the group, which is `role="radiogroup"`; in a [Field](./field.html), bind
`:aria-labelledby="labelId"` and `:aria-describedby="describedBy"`.

Underneath are native radio inputs sharing one `name`, laid invisible over the drawn circles: the
browser gives the keyboard (one Tab stop, the arrows move and pick, skipping disabled answers), a
form submits the value and each answer is a `<label>`, at least 44 px tall on touch. A description
is the radio's `aria-describedby`, not part of its name. Built on OpenVue's RadioButtonGroup and
RadioButton, unstyled.

<<< ./demos/RadioGroupSchedule.vue

<<< ./demos/RadioGroupStates.vue

:::
