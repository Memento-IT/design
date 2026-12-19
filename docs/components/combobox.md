---
title: Combobox
description: A field to type into to find one item in a long list, with a button that lists them all.
---

<script setup>
import ComboboxUser from "./demos/ComboboxUser.vue";
import ComboboxServers from "./demos/ComboboxServers.vue";
</script>

<Demo>
  <ComboboxUser />
</Demo>

Typing narrows the list under the field to the items that contain what was typed, capitals and
accents aside. The arrow keys move through it, Enter picks; the button at the end lists everything.
Leaving the field with a text that names nothing puts back what was picked.

**When to use**

- One item from a list too long to scroll: a person, a server, a project.
- A list the reader knows by name, who would rather type than look.
- A short list the reader takes in at a glance: a [Select](./select.html).

<div class="tips">

::: tip Do
- A [Label](./label.html) above it, and a placeholder that says what to type.
- Show a second line when names repeat: the company, the role.
:::

::: danger Don't
- Use it for free text: what is typed is only a search.
- Hide the button that lists everything: some readers do not know what to type.
:::

</div>

## Groups, marks, sizes and states

<Demo>
  <ComboboxServers />
</Demo>

Items can sit under a heading: the company a server belongs to. A heading the search empties is
left out. Each item can carry a mark before its name, and the picked item's mark stays in the
field. A cross clears the choice. A small size sits in toolbars; disabled, it is greyed.

::: details For developers

```ts
import { Combobox, type ComboboxOption, type ComboboxGroup } from "@memento/ui/combobox";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `O[] \| ComboboxGroup<O>[]` | Items `{ value, label, description?, keywords?, disabled? }` (`O` extends `ComboboxOption`, so an item can carry more for the slots), or groups `{ heading, options }`; an empty `heading` draws none. |
| `v-model` | `O["value"] \| null` | The picked item's value; `null` when cleared. |
| `default-value` | `O["value"]` | Where an unbound combobox starts. |
| `filter` | `boolean` | On by default: the kit filters `options` on the text, ignoring case and accents, in the label, description and keywords. Off: the app does, on `@search`, and passes the results as `options`. |
| `dropdown` | `boolean` | On by default: the button that lists everything. |
| `clearable` | `boolean` | A cross that clears the value. |
| `placeholder` | `string` | Shown while the field is empty. |
| `empty-message` | `string` | In the list when nothing matches; by default the locale's `emptySearchMessage`, else «No results». |
| `toggle-label` / `clear-label` | `string` | The buttons' accessible names; by default the locale's `memento.showAll` and `clear`, else «Show all», «Clear». |
| `size` | `sm` · `default` | 32 or 36 px tall; 44 px on a touch screen. |
| `invalid` / `disabled` | `boolean` | `invalid` sets `aria-invalid` on the input (the red border). |
| `id` | `string` | On the input, so a `<Label for>` names it. |
| `class` | | On the field's box (`w-full` by default). |

| Slot | Scope | What it draws |
| --- | --- | --- |
| `leading` | `{ option, selected }` | A mark before each item in the list, and before the picked item's label in the field. |
| `option` | `{ option, selected }` | An item's content in the list instead of its label and description. |

| Event | Payload | When |
| --- | --- | --- |
| `update:modelValue` | `value \| null` | An item is picked, or the value cleared. |
| `search` | `query` | The reader typed (`""` from the dropdown button or ↓). With `filter` off, set `options` to the results. |

`aria-*` and `data-*` attributes go on the input, the rest on the box.

Built on OpenVue's AutoComplete, unstyled: `role="combobox"`, `aria-expanded`,
`aria-activedescendant`, ↑/↓ through the list, Enter picks, Tab picks the highlighted item. The list
is `Select`'s, placed by `useFloating`, at least as wide as the field. What the kit changes:

- The text typed is a search, never the value (OpenVue writes every keystroke to its model).
- Leaving the field: a text that names an item exactly picks it, an empty one clears the value,
  anything else puts back the picked item's label (OpenVue's `force-selection` emptied the field).
- Escape with the list open closes it and puts back the label, marked handled, so a surrounding
  sheet or dialog stays open; with the list closed it reaches them. ↓ on a closed field opens the
  list.
- The buttons are out of the Tab order and named; the input's `aria-controls` names the listbox
  (OpenVue's named the panel around it). An item's name is its label and description; a group's
  heading is hidden from assistive technology and added to each of its items' names instead
  ("srv-nordlys-01 Domain controller · Failed, Nordlys Bygg AS").

Moving from OpenVue's `AutoComplete`: pass the items as `options` (no `suggestions`, `@complete`,
`option-label` or `force-selection`), bind `v-model` to the value, and use `@search` only for a
search the server runs. `empty-search-message` is `empty-message`; `@item-select` and `@clear` are
`update:modelValue`.

<<< ./demos/ComboboxUser.vue

<<< ./demos/ComboboxServers.vue

:::
