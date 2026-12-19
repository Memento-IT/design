---
title: Multi-select
description: Several choices from a list, ticked in the list and shown in the field as chips or a count.
---

<script setup>
import MultiSelectServers from "./demos/MultiSelectServers.vue";
import MultiSelectStates from "./demos/MultiSelectStates.vue";
</script>

<Demo>
  <MultiSelectServers />
</Demo>

A press opens the list under the field; each press on a row ticks or unticks it, and the list stays
open until the reader is done. The field shows what is ticked. A search over the list narrows it
as the reader types.

**When to use**

- Several choices from one list, in a form or a filter: the servers to patch, the companies to show.
- A list too long to show as boxes to tick on the page.
- A handful of choices that all fit on the page: [Checkbox](./checkbox.html)es, side by side.

<div class="tips">

::: tip Do
- A [Label](./label.html) above it, and a placeholder that says what to pick.
- Turn on the search when the list scrolls.
:::

::: danger Don't
- Use it for one choice: a [Select](./select.html) says that only one is taken.
- Hide what is ticked: when the names do not fit, show the count.
:::

</div>

## Count, sizes and states

<Demo>
  <MultiSelectStates />
</Demo>

The field shows the first two choices and how many more, or only how many. A small size sits in
toolbars; a wrong choice is red; disabled, it is greyed. On a phone every multi-select is a field's
height, and each row a finger's.

::: details For developers

```ts
import { MultiSelect, type MultiSelectOption } from "@memento/ui/multi-select";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `MultiSelectOption<T>[]` | `{ value, label, disabled? }` (`Select`'s `SelectOption`), `T` a `string` or a `number`. |
| `v-model` | `T[]` | The ticked values, in the order ticked; `[]` when none. |
| `default-value` | `T[]` | Where an unbound one starts. |
| `placeholder` | `string` | Shown while nothing is ticked. |
| `display` | `chips` · `count` | `chips` (default): the first `max-chips` labels, then «+N», in the list's order. `count`: `selected-label`. |
| `max-chips` | `number` | How many chips before «+N». 2 by default. |
| `selected-label` | `string` | The count's words, `{0}` the number. By default the app's OpenVue locale (`selectionMessage`). |
| `filter` | `boolean` | A search over the list, which takes the focus when the list opens. |
| `filter-placeholder` | `string` | The search's placeholder. |
| `empty-message` / `empty-filter-message` | `string` | No options; nothing matches the search. By default the app's OpenVue locale. |
| `size` | `sm` · `default` | 32 or 36 px tall; 44 px on a coarse pointer, with 16 px text on a phone, whatever the size. |
| `clearable` | `boolean` | A ✕ while something is ticked, which empties it. Delete or Backspace on the closed box does the same. |
| `clear-label` | `string` | The ✕'s name. By default the app's OpenVue locale (`clear`), else «Clear». |
| `invalid` | `boolean` | Sets `aria-invalid` on the combobox, which draws the error state. |
| `disabled` / `required` | | As on a form control. |
| `id` | `string` | On the combobox (an input), so a `<Label for>` names it. |
| `class` | | On the box (its width: `w-fit` by default). |

| Slot | Scope | What it draws |
| --- | --- | --- |
| `option` | `{ option, selected }` | A row's content after its box, instead of its label. |

Emits `update:modelValue`. `aria-*` and `data-*` attributes go on the combobox, the rest on the box.
The combobox's value is the ticked labels, so a screen reader hears them with its name.

The keyboard is OpenVue's: ↓ or Enter opens the list, ↑/↓ move, Space or Enter ticks, typing jumps
to a row (or types in the search). Escape with the list open closes it and is marked handled, so a
dialog around stays open; with the list closed it is left to the dialog or the app. Built on
OpenVue's MultiSelect, unstyled; the list is placed by `useFloating`, at least as wide as the box.

<<< ./demos/MultiSelectServers.vue

<<< ./demos/MultiSelectStates.vue

:::
