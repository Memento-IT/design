---
title: Command
description: A search box over a list of actions and pages. Type to narrow it, arrows to move, Enter to run.
---

<script setup>
import CommandList from "./demos/CommandList.vue";
import CommandPalette from "./demos/CommandPalette.vue";
</script>

<Demo>
  <CommandList />
</Demo>

The list is in groups with grey headings. The highlighted row runs when you press Enter or click
it. A keyboard shortcut on the right tells the reader how to reach it without the list next time.

**When to use**

- The ⌘K palette: go to any page or run any action from the keyboard.
- Picking one thing from a long list that the reader would rather type than scroll.

<div class="tips">

::: tip Do
- Start each row with a verb or the page's name: «New ticket», «Servers».
- Say so when nothing matches.
:::

::: danger Don't
- A command list for a form's choice. That is a [Select](./select.html).
- More than a few groups: the reader types, they do not browse.
:::

</div>

## In a dialog

<Demo center>
  <CommandPalette />
</Demo>

The palette is the same list inside a [Dialog](./dialog.html). This site's own search is built
this way.

::: details For developers

```ts
import { Command, type CommandGroup, type CommandOption } from "@memento/ui/command";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `groups` | `CommandGroup[]` | The rows, in headed groups. A group with no rows is left out. |
| `filter` | `boolean` | Filter as the reader types: every word must be in a row's label or keywords. Without it, filter yourself on `v-model:query`. |
| `v-model:query` | `string` | The search text. |
| `placeholder` | `string` | The input's placeholder. |
| `input-label` / `list-label` | `string` | Accessible names of the input and the list. |
| `class` | | Merged last. |

| `CommandOption` | What it does |
| --- | --- |
| `value` | Unique in the list. |
| `label` | The row's text. |
| `select` | Runs on Enter or a click. |
| `icon` | A component before the label. |
| `shortcut` | A text (`"G S"`), or keys, each drawn as a [Kbd](./kbd.html) (`["⌘", "K"]`). |
| `keywords` | Matched by `filter`, never shown. |
| `ariaLabel` | The row's name when it shows more than its label. |
| `disabled` | Greyed, skipped by the arrows. |

| Slot | What it is |
| --- | --- |
| `#option="{ option }"` | A row's content between its icon and its shortcut. |
| `#empty` | Shown when no row matches; without it, nothing is. |
| `#status` | Under the rows («Searching…»). |
| default | Under the list (a line of shortcuts). |

The focus stays in the input (`role="combobox"`, `aria-activedescendant`); each row's accessible
name ends with its group's heading. The highlight goes back to the top row whenever the rows
change.

<<< ./demos/CommandList.vue

<<< ./demos/CommandPalette.vue

:::
