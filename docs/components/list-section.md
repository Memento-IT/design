---
title: List section
description: "A titled group of rows that folds: a quiet header with the group's name and count, the rows under it."
---

<script setup>
import ListSectionGroups from "./demos/ListSectionGroups.vue";
</script>

<Demo>
  <ListSectionGroups />
</Demo>

A list split into groups the reader can fold. The header is small and grey: it labels the rows, the
rows are what is read. A count says how many are inside, folded or not. The rows slide shut and
open again under the header.

**When to use**

- A long list that falls into a few groups: waiting on you, in progress, done.
- A group the reader rarely needs, folded by default («Done this week»).

<div class="tips">

::: tip Do
- Name the group by what the rows have in common, short: «In progress».
- One line of why under the name when it is not obvious.
- The same space between every group on the page.
:::

::: danger Don't
- A tinted band or a box for the group: the hairline under the header is enough.
- One section with one group: then it is just a list.
:::

</div>

::: details For developers

```ts
import { ListSection } from "@memento/ui/list-section";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The group's name, in an `h2` around the fold button. |
| `count` | `number` | Mono, after the title. |
| `why` | `string` | A grey line beside (desktop) or under (phone) the title, outside the button. |
| `v-model:open` | `boolean` | Open by default; without `v-model` the section keeps its own state. |
| `id` | `string` | `data-group` on the section (else the title). |
| `class` | | Merged last. |

It sets no outer margin: the page spaces its sections (the demo's `flex flex-col gap-6`).

| Slot | What goes in it |
| --- | --- |
| default | The rows (a `div.rows` of [List rows](./list-row.html)). Not rendered while folded. |
| `lead` | A control before the title (a «select all» box), outside the button. |
| `actions` | A control at the header's end. |

Emits `update:open`. The heading wraps its toggle (the accordion pattern), with `aria-expanded` and
`aria-controls`, so screen readers can jump between groups. It is a
[Collapsible](./collapsible.html) (the `section` is its root): the rows fold with its motion.

<<< ./demos/ListSectionGroups.vue

:::
