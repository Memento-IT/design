---
title: Number input
description: A field for a number, an amount or a count, written the reader's way, with optional minus and plus buttons.
---

<script setup>
import NumberInputCurrency from "./demos/NumberInputCurrency.vue";
import NumberInputHours from "./demos/NumberInputHours.vue";
import NumberInputStates from "./demos/NumberInputStates.vue";
import NumberInputSteppers from "./demos/NumberInputSteppers.vue";
</script>

<Demo>
  <NumberInputHours />
</Demo>

A field that only takes a number. It writes the number the way the reader's language does (a comma
or a point, spaces between thousands) and can carry a unit after it, such as hours. The arrow keys
step it up and down; a phone shows its number keys.

**When to use**

- A number the reader types: hours spent, a price, a number of licences, a port.
- For a number picked from a handful, a [Select](./select.html); for a code made of digits (a
  phone number, a postcode), an [Input](./input.html).

<div class="tips">

::: tip Do
- Put the unit in the field ("h", "€"), so the label stays short.
- Say the limits in the hint when there are some: the field keeps to them when the reader leaves it.
:::

::: danger Don't
- A number field for an identifier: a leading zero or a long number would be changed.
- Minus and plus buttons on a number the reader usually types, such as an amount.
:::

</div>

## Amounts

<Demo>
  <NumberInputCurrency />
</Demo>

An amount is written in its currency, in the reader's language: kroner or euros, with their decimals.
Amounts sit on the right of the field, so they line up in a column.

## Minus and plus

<Demo>
  <NumberInputSteppers />
</Demo>

For a small count that changes by one or a few: minus and plus at each end, or up and down at the
end. A button greys out at the limit. On a phone each button is a full fingertip wide, and a press
leaves the keyboard closed.

## States and sizes

<Demo>
  <NumberInputStates />
</Demo>

A wrong value draws the field's edge in red, with the reason under it. A small size sits in a dense
table or a toolbar; disabled, the field is greyed and cannot be changed.

::: details For developers

```ts
import { NumberInput } from "@memento/ui/number-input";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `number \| null` | The value; `null` when the field is empty. Written when the field is left, on Enter, an arrow key or a stepper, not on every key (see below). |
| `default-value` | `number \| null` | Where an unbound field starts. |
| `id` | `string` | On the `<input>`, so a `<Label for>` names it. |
| `size` | `sm` · `default` | 28 or 32 px tall (44 px on a coarse pointer). |
| `min` / `max` | `number` | The value is kept between them when the field is left; a stepper greys out at them. |
| `step` | `number` | What an arrow key or a stepper adds. `1` by default. |
| `mode` | `decimal` · `currency` | `currency` formats with `currency` (`EUR`, `NOK`) and `currency-display`. |
| `locale` | `string` | The number format's language (`nb-NO`, `fr-FR`); the browser's when unset. |
| `prefix` / `suffix` | `string` | Text before or after the number, inside the field (`" h"`). |
| `use-grouping` | `boolean` | Spaces or points between thousands. On by default; off for a port or a year. |
| `min-fraction-digits` / `max-fraction-digits` | `number` | Decimals shown and allowed. `max-fraction-digits="0"` for whole numbers. |
| `show-buttons` | `boolean` | Minus and plus inside the field. |
| `button-layout` | `horizontal` · `stacked` | Minus at the start and plus at the end (default), or up over down at the end (side by side on a coarse pointer). |
| `align` | `start` · `center` · `end` | The text's alignment; `end` for amounts. Centred between horizontal buttons by default. |
| `invalid` | `boolean` | Sets `aria-invalid`, which draws the error state. |
| `placeholder` / `disabled` / `readonly` / `required` | | As on a form control. |
| `class` | | On the box (its width: `w-full` by default). |

Every other attribute (`aria-label`, `aria-describedby`, `name`, `data-*`, listeners) goes to the
`<input>`, a `role="spinbutton"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`. Emits
`update:modelValue` with a number or `null`, never text.

- **The model is written when the field is left**, as in OpenVue: while the reader types, the field
  formats itself and writes nothing, since a model written on every key would reformat the text
  under the caret («12,» would lose its comma). `min` and `max` clamp at the same moment.
- **The phone's keypad**: `inputmode="decimal"`, or `numeric` (digits only) when
  `max-fraction-digits` is `0`. OpenVue asks for `numeric` unless `min-fraction-digits` is set, so
  a phone could not type «1,5»; pass `inputmode` to choose another.
- **The steppers** are out of the tab order and hidden from screen readers (the arrow keys and the
  spinbutton's own actions do their work). A mouse press focuses the field and repeats while held;
  a finger's press steps without focusing it, so the phone's keyboard stays closed.
- From OpenVue's `InputNumber`: `input-id` is `id`, `size="small"` is `size="sm"`, `input-class`
  is `align` (the text is always tabular), and `fluid` is the default.

Built on OpenVue's InputNumber, unstyled; the steppers are the kit's, in its button slots.

<<< ./demos/NumberInputHours.vue

<<< ./demos/NumberInputCurrency.vue

<<< ./demos/NumberInputSteppers.vue

<<< ./demos/NumberInputStates.vue

:::
