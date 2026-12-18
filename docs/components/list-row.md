---
title: List row
description: "One thing in a list, on one line: its mark, its name, one line of detail, and on the right its time and status."
---

<script setup>
import ListRowList from "./demos/ListRowList.vue";
import ListRowSlots from "./demos/ListRowSlots.vue";
</script>

<Demo>
  <ListRowList />
</Demo>

A list is rows, not cards: a soft hairline between them, no box around the list. Each row leads
with a [monogram](./monogram.html) (the thing's logo, or its initials on a colour of its own) or an
icon, then the name and one line of detail, then the time and the status at the right, where they
line up from row to row. The whole row is the link.

**When to use**

- A list of things the reader opens one by one: tickets, servers, users, backups.
- Grouped under headings: [List section](./list-section.html). Many columns to compare:
  [Table](./table.html).

<div class="tips">

::: tip Do
- A status as a mark and its word: the colour follows the rule (blue at work, orange waits on you,
  red broken, grey done).
- At most one visible action per row, a small outlined button, always last.
:::

::: danger Don't
- A box or a tinted band around the list.
- Several buttons in a row, or a button that moves the columns from row to row.
:::

</div>

## With an icon and an action

<Demo>
  <ListRowSlots />
</Demo>

An icon instead of initials, a line under the detail for something to notice, and the row's one
action at the end.

::: details For developers

```ts
import { ListRow } from "@memento/ui/list-row";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The row's name (or the default slot). |
| `meta` | `string` | One grey line under it (or `#meta`). |
| `monogram` | `string` | Initials in the leading [Monogram](./monogram.html); the first two letters, upper case. |
| `monogram-src` | `string` | An image URL, the thing's logo, in the square instead of the initials; the initials if it fails to load. |
| `hue` | `number` | Tints the monogram (0–360, `.monogram` in theme.css): a soft colour of the thing's own, never a status. Grey without it. |
| `time` | `string` | Right-hand, mono, tabular. |
| `status` | `Status` | A [Status dot](./status-dot.html) at the end. |
| `as` | `string \| Component` | `div` by default; `a`, `button` or a component (`RouterLink`) makes the row interactive (hover, focus). |
| `as-child` | `boolean` | Lends the row's look to the one child instead. |
| `class` | | Merged last. |

| Slot | What goes in it |
| --- | --- |
| default | The title. |
| `leading` | An icon instead of the initials, in the 28 px square. |
| `meta` | The line under the title. |
| `extra` | A line under the meta, for what is not the row's state. |
| `trailing` | Before the time and status: the row's one action. |

Put the rows in an element with the `rows` utility (`<div class="rows">`) for the hairlines. The row
is at least 44 px tall.

<<< ./demos/ListRowList.vue

<<< ./demos/ListRowSlots.vue

:::
