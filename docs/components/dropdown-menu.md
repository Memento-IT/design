---
title: Dropdown menu
description: A short list of actions or choices that opens from a button. The way to keep a row or a toolbar to one visible button.
---

<script setup>
import DropdownMenuActions from "./demos/DropdownMenuActions.vue";
import DropdownMenuChoices from "./demos/DropdownMenuChoices.vue";
</script>

<Demo center>
  <DropdownMenuActions />
</Demo>

The menu opens under its button and closes when an action is picked, on Escape or on a press
outside. The arrow keys move through it; a destructive action is red and comes last.

**When to use**

- The other actions of a row or a page, behind one «more» button.
- A view's settings: how to sort, what to show.

<div class="tips">

::: tip Do
- The most used action first, the destructive one last, after a line.
- Name an icon-only button: «More actions for srv-file-02».
:::

::: danger Don't
- The page's main action hidden in a menu. It is a [Button](./button.html).
- A menu for choosing a form's value. That is a [Select](./select.html).
:::

</div>

## Choices

<Demo center>
  <DropdownMenuChoices />
</Demo>

A menu can hold one choice out of several (a dot) and options that turn on and off (a tick).
Options that turn on and off keep the menu open, so the reader can set several.

::: details For developers

```ts
import { DropdownMenu, type DropdownMenuEntry } from "@memento/ui/dropdown-menu";
```

The trigger is the one child of the default slot (`{ open }`); the menu is the `items` array.

| Prop | Type | What it does |
| --- | --- | --- |
| `items` | `DropdownMenuEntry[]` | The rows. |
| `v-model:open` / `default-open` | `boolean` | The open state. |
| `modal` | `boolean` (default `true`) | While open, nothing behind it takes hover or clicks. |
| `side`, `align` | `top` · `right` · `bottom` · `left`; `start` · `center` · `end` | Where it opens (default below, centred). |
| `side-offset`, `align-offset`, `collision-padding` | `number` | Gaps, in px. |
| `content-class` | | Classes for the panel (its width). Other attributes go on the panel too. |
| `disabled` | `boolean` | The trigger does not open it. |

| Entry | Shape |
| --- | --- |
| Action | `{ label, select, icon?, shortcut?, disabled?, variant?: "destructive", inset?, keepOpen? }` |
| Link | `{ label, href, target?, rel? }`, or `to` for a route (needs vue-router) |
| Checkbox | `{ type: "checkbox", label, checked, onUpdate }` |
| Radio group | `{ type: "radio", value, options: [{ value, label }], onUpdate }` |
| Label | `{ type: "label", label }`, skipped by the arrows |
| Group | `{ label?, items }` |
| Separator | `{ separator: true }` |

Every row may carry `key`, `class`, `testid` and `attrs` (`data-*`). The `#item` slot
(`{ item, checked, highlighted }`) and the `#label` slot (`{ item }`) draw richer rows; tell them
apart by `key`.

<<< ./demos/DropdownMenuActions.vue

<<< ./demos/DropdownMenuChoices.vue

:::
