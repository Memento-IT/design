---
title: Field
description: A label, a hint and an error tied to one control, above it in a form or beside it in a settings row.
---

<script setup>
import FieldInput from "./demos/FieldInput.vue";
import FieldError from "./demos/FieldError.vue";
import FieldSettings from "./demos/FieldSettings.vue";
</script>

<Demo>
  <FieldInput />
</Demo>

The label over the control, a grey hint under the control when the reader needs one: fields side
by side keep their controls level, whichever of them has a hint. A field the form cannot do
without says «required» beside its label, quietly.

**When to use**

- Every control in a form: a text field, a select, a group of radio buttons.
- A row of a settings page, its label on the left and its control on the right.

<div class="tips">

::: tip Do
- Say what is wrong under the control, and how to put it right.
- Keep the hint to one line: what the value is for, or its format.
:::

::: danger Don't
- A placeholder in place of a label or a hint: it disappears as the reader types.
- A hint that only repeats the label.
:::

</div>

## An error

<Demo>
  <FieldError />
</Demo>

The control's edge turns red, and the reason is under it in red words: what is wrong and what to
type instead. Here it shows while the address is incomplete; after a refused save, each field
shows its own (see [A settings form](../patterns/settings-form.html)).

## A settings row

<Demo>
  <FieldSettings />
</Demo>

Beside its control, the label and hint take the left and the control the right, all controls at
one width, so a card of settings reads down two straight columns. Where the card is narrow (a
phone, a side panel), the row stacks: label, hint, control. A switch sits at the row's end.

::: details For developers

```ts
import { Field } from "@memento/ui/field";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `id` | `string` | The control's id: the label's `for`, and the root of the label's, hint's and error's ids (`<id>-label`, `<id>-hint`, `<id>-error`). |
| `label` | `string` | The label's text (or the `label` slot). |
| `hint` | `string` | A grey line under the control, before the error; in a settings row, under the label. |
| `error` | `string` | The reason under the control, in red; the slot's `invalid` turns on. |
| `required` | `boolean` | «required» beside the label, and `required` in the slot. |
| `required-label` | `string` | That word; by default the app's locale (`memento.required`), else "required". |
| `orientation` | `vertical` · `horizontal` | Above the control (the default), or a settings row beside it. |
| `class` | | On the root (a row's padding). |

| Slot | Scope | What it draws |
| --- | --- | --- |
| default | `{ id, labelId, describedBy, invalid, required }` | The control. Bind `:id`, `:aria-describedby="describedBy"`, `:invalid` (and `:required`). |
| `label` | | The label's content instead of `label` (a badge beside it). |
| `meta` | | More after the hint: a source, a recommended value, a link. |

`describedBy` is the hint's and the error's ids, hint first, or `undefined` when there is neither.
A control a `<label for>` cannot name (a [Radio group](./radio-group.html), a group of checkboxes)
takes `:aria-labelledby="labelId"` instead of `:id`. The error has no live region: a refused save
announces itself once, from its summary at the top of the form.

`horizontal` makes the field a CSS container (`@container`): its two columns (the label, then the
control at 20rem) appear when the field is 36rem wide, whatever the window. A control in the slot
can align with `@xl:` variants, which read the field (`@xl:justify-end` puts a switch at the end).
A card of rows is the app's: a `divide-y` card with `px-4`, each field `py-3.5`.

<<< ./demos/FieldInput.vue

<<< ./demos/FieldError.vue

<<< ./demos/FieldSettings.vue

:::
