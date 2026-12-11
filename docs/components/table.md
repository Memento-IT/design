---
title: Table
description: Rows and columns, for values the reader compares down a column.
---

<script setup>
import TableLicences from "./demos/TableLicences.vue";
import TableEmptyState from "./demos/TableEmptyState.vue";
</script>

<Demo>
  <TableLicences />
</Demo>

Column labels on top, a hairline between rows, no box around it. Numbers line up on the right; the
status is a mark and a word; the one action of a row sits in the last column.

**When to use**

- Several values per row that the reader compares down the columns: seats, dates, sizes.
- Not for a list of things to open one by one, with a title and a line under it: that is a
  [List row](./list-row.html).

<div class="tips">

::: tip Do
- Numbers in fixed-width columns on the right, so they line up.
- At most one action per row, a small outlined button, always in the last column.
:::

::: danger Don't
- A box or a tinted band around the table.
- Colour in a cell without a word beside it.
:::

</div>

## Empty

<Demo>
  <TableEmptyState />
</Demo>

When there is no row, one line across the whole table says so, under the column labels.

::: details For developers

```ts
import {
    Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption, TableEmpty
} from "@memento/ui/table";
```

The parts are the HTML table's, styled: `Table` (a `<table>` in a scrolling container, so a wide
table scrolls on a phone instead of the page), `TableHeader` (`<thead>`), `TableBody` (`<tbody>`),
`TableFooter` (`<tfoot>`, a muted band), `TableRow` (`<tr>`, a hairline under it and the hover
tint), `TableHead` (`<th>`), `TableCell` (`<td>`), `TableCaption` (`<caption>`, under the table).
Each takes `class`, merged last; other attributes (`colspan`) fall through.

| Part | Prop | What it does |
| --- | --- | --- |
| `TableEmpty` | `colspan` | The columns its one cell spans (default 1). Its slot is the message. |
| `TableRow` | `data-state="selected"` | Draws the row as selected. |

Cells do not wrap (`whitespace-nowrap`); give a column a width (`w-20`) to keep it steady from row
to row. A checkbox in a cell is lined up and loses the cell's right padding.

<<< ./demos/TableLicences.vue

<<< ./demos/TableEmptyState.vue

:::
