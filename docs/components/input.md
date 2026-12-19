---
title: Input
description: A one-line text field, with its label above it and a hint or an error under it.
---

<script setup>
import InputField from "./demos/InputField.vue";
import InputStates from "./demos/InputStates.vue";
</script>

<Demo>
  <InputField />
</Demo>

A field for one line of text: a name, an address, a number. The label sits above it, a short hint
under it when the reader needs one.

**When to use**

- A short answer the reader types: a server name, an email, a number of licences.
- For several lines, a [Textarea](./textarea.html); for a choice from a list, a
  [Select](./select.html) or a [Native select](./native-select.html).

<div class="tips">

::: tip Do
- Always a visible [Label](./label.html) above the field.
- Say what is wrong under the field, in words, when the value cannot be used.
:::

::: danger Don't
- A placeholder instead of a label: it disappears as soon as the reader types.
- A field wider than the answer it takes.
:::

</div>

## States

<Demo>
  <InputStates />
</Demo>

A number field gives back a number. A wrong value draws the field's edge in red, with the reason
under it. A disabled field is greyed and cannot be changed.

::: details For developers

```ts
import { Input } from "@memento/ui/input";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string \| number \| null` | The value; `null` (a nullable field from an API) shows as empty. With `type="number"` it is a number when the text parses as one, the text otherwise (`""` while empty). |
| `default-value` | `string \| number` | Where an unbound field starts. |
| `invalid` | `boolean` | Sets `aria-invalid`, which draws the error state. |
| `size` | `sm` · `default` | 32 or 36 px tall (a toolbar's filter is `sm`); 44 px on a touch screen. |
| `class` | | On the `<input>`, merged last, so it wins a conflict. |

The `leading` slot puts a mark at the field's start (a person, a mail, a house), decorative: the
label names the field. The input then sits in a box (`data-slot="input-group"`) and keeps every
attribute (`id`, `aria-*`, `autocomplete`) and `class`.

```vue
<Input id="login-user" v-model="user" autocomplete="username">
  <template #leading><User /></template>
</Input>
```

Every other attribute (`id`, `type`, `placeholder`, `disabled`, `aria-*`, `min`, …) goes to the
`<input>`. `aria-invalid="true"` draws the error state; tie the message to the field with
`aria-describedby`. On a phone the text is 16 px, so iOS does not zoom in; on a coarse pointer the
field is 44 px tall. Built on OpenVue's InputText, unstyled.

<<< ./demos/InputField.vue

<<< ./demos/InputStates.vue

:::
