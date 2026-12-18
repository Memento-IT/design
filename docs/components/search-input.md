---
title: Search input
description: A field to search or filter a list, with a magnifier at its start and a cross that empties it.
---

<script setup>
import SearchInputList from "./demos/SearchInputList.vue";
import SearchInputStates from "./demos/SearchInputStates.vue";
</script>

<Demo>
  <SearchInputList />
</Demo>

A text field with a magnifier at its start. Once the reader types, a cross at its end empties it,
and Escape does the same. The list under it follows what is typed.

**When to use**

- Filtering a list or a table on the same page: servers, users, tickets.
- A search the reader starts by typing, in a page's toolbar or at the top of a panel.

<div class="tips">

::: tip Do
- Name the field, even when its placeholder seems to: «Search servers».
- Say how many results there are, and what to do when there are none.
:::

::: danger Don't
- A search field for a choice from a known list: that is a [Combobox](./combobox.html).
- Search for every key on a slow search: wait until the reader pauses.
:::

</div>

## Waiting, small and disabled

<Demo>
  <SearchInputStates />
</Demo>

While results are on their way, a small spinner takes the cross's place. The small size sits in a
toolbar beside small buttons. A disabled field is greyed.

::: details For developers

```ts
import { SearchInput } from "@memento/ui/search-input";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string` | The text. |
| `default-value` | `string` | Where an unbound field starts. |
| `placeholder` | `string` | Shown while empty. Not a name: give `aria-label` or a `<Label for>`. |
| `size` | `sm` · `default` | 28 or 32 px tall; 44 px on a touch screen. |
| `loading` | `boolean` | A spinner in place of the cross. |
| `disabled` | `boolean` | Greyed, no cross. |
| `invalid` | `boolean` | `aria-invalid` on the input, the red edge. |
| `clear-label` | `string` | The cross's name; by default the app's OpenVue locale (`clear`), else "Clear". |
| `class` | | On the box (its width). |

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `string` | Every change. |
| `clear` | | The cross or Escape emptied it. |

Every other attribute (`id`, `name`, `aria-*`, `autocomplete`) goes to the `<input>`, which is
`type="search"` with `enterkeyhint="search"` (a phone's keyboard shows a search key); the browser's
own cross is hidden. The cross is a button in the Tab order and gives the focus back to the field.
Escape empties a field with text and stops there; on an empty field it goes through, so a
[Dialog](./dialog.html) or a [Sheet](./sheet.html) around it still closes. The spinner is
decorative: announce the result's count in a `role="status"`, as the demo does. Built on OpenVue's
InputText, unstyled.

<<< ./demos/SearchInputList.vue

<<< ./demos/SearchInputStates.vue

:::
