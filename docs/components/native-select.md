---
title: Native select
description: The browser's own drop-down, drawn like the kit's fields, for plain lists of options.
---

<script setup>
import NativeSelectFilter from "./demos/NativeSelectFilter.vue";
import NativeSelectStates from "./demos/NativeSelectStates.vue";
</script>

<Demo>
  <NativeSelectFilter />
</Demo>

The browser's own list: on a phone it opens the phone's picker. It looks like an
[Input](./input.html), with a chevron at the end.

**When to use**

- A filter over a list, with an «All» choice at the top.
- A field whose answer is one of a few plain words, in a form that is submitted.
- Choices that need more than text, or a list styled like the rest of the kit:
  [Select](./select.html).

<div class="tips">

::: tip Do
- Put the empty choice first, named for what it means: «All companies».
- A [Label](./label.html) above it, as any field.
:::

::: danger Don't
- Icons, colours or two lines per choice: the browser draws only text.
- A list of hundreds: use a search instead.
:::

</div>

## States

<Demo>
  <NativeSelectStates />
</Demo>

A missing answer draws the edge in red, with the reason under it. Disabled, it is greyed.

::: details For developers

```ts
import { NativeSelect } from "@memento/ui/native-select";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string \| number \| null` | The picked `<option>`'s value. |
| `invalid` | `boolean` | Sets `aria-invalid`, which draws the red edge. |
| `size` | `sm` · `default` | 32 or 36 px tall; 44 px on a touch screen. |
| `class` | | On the wrapper (its width: `w-fit` by default). |

The default slot holds the `<option>`s (and `<optgroup>`s). Every other attribute (`id`, `name`,
`disabled`, `required`, `aria-*`) goes to the `<select>`, not the wrapper. `aria-invalid="true"`
draws the error state. 16 px text on a phone, 44 px tall on a coarse pointer.

<<< ./demos/NativeSelectFilter.vue

<<< ./demos/NativeSelectStates.vue

:::
