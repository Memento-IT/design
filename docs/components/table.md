---
title: Table
description: Rows and columns, for values the reader compares down a column.
---

<script setup>
import TableLicences from "./demos/TableLicences.vue";
import TableEmptyState from "./demos/TableEmptyState.vue";
import TableSortable from "./demos/TableSortable.vue";
</script>

<Demo>
  <TableLicences />
</Demo>

Column labels on top, a hairline between rows, no box around it. Numbers line up on the right; the
status is a mark and a word; the one action of a row sits in the last column. A row only changes
colour under the pointer when it opens something.

**When to use**

- Several values per row that the reader compares down the columns: seats, dates, sizes.
- Not for a list of things to open one by one, with a title and a line under it: that is a
  [List row](./list-row.html).

<div class="tips">

::: tip Do
- Keep the column labels on columns the reader compares, with no box around the table.
- Numbers in fixed-width columns on the right, so they line up.
- At most one action per row, a small outlined button, always in the last column.
:::

::: danger Don't
- A box or a tinted band around the table.
- Colour in a cell without a word beside it.
:::

</div>

## Sorting

<Demo>
  <TableSortable />
</Demo>

Press a column's label to sort by it; press again to turn the order round. The arrow beside the
label shows the sorted column and its direction; the other columns show a faint pair of arrows.
Numbers and dates sit on the right, their label too. One column is sorted at a time.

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
`TableFooter` (`<tfoot>`, a muted band), `TableRow` (`<tr>`, a hairline under it), `TableHead`
(`<th scope="col">`), `TableCell` (`<td>`), `TableCaption` (`<caption>`, under the table). Each
takes `class`, merged last; other attributes (`colspan`, `@click`) fall through.

| Part | Prop | What it does |
| --- | --- | --- |
| `Table` | `label` | The table's name when its columns are wider than the page and it scrolls sideways: only then is its box a focusable region, so a keyboard can scroll it. Else the locale's `memento.table`, else «Table». |
| `TableHead` | `scope` | `col` by default; `row` for a row's own label. |
| `TableHead` | `sortable` | The label becomes a button the size of the cell, with the sort's arrow, and the `<th>` gets `aria-sort` (`ascending`, `descending`, `none`). |
| `TableHead` | `sort` | `"asc"`, `"desc"` or `null` (not the sorted column). The app keeps it. |
| `TableHead`, `TableCell` | `align` | `"right"` for numbers and dates (a cell adds `tabular-nums`; a sortable label puts its arrow on the left, so the label ends on the edge). `"left"` by default. |
| `TableRow` | `interactive` | The row opens or picks something: the hover tint, a pointer cursor, and the tint while a control inside it has the keyboard's focus. A plain row stays still. |
| `TableRow` | `data-state="selected"` | Draws the row as selected. |
| `TableEmpty` | `colspan` | The columns its one cell spans (default 1). Its slot is the message. |

| Event | Payload | When |
| --- | --- | --- |
| `TableHead` `sort` | `"asc"` · `"desc"` | The label was pressed: `asc` from an unsorted column, then `desc`, `asc` … The app sorts (or asks the server) and passes `sort` back; it may pick another order. |

The table does not sort or page by itself: it shows the rows it is given. A long list sorts on the
server and pages with [Pagination](./pagination.html) under the table.

An interactive row still needs a link or a button inside it, its name for instance, for the
keyboard: a `<tr>` takes no focus. Rows that only show values stay plain: the hover tint is a
promise that a press does something.

Cells do not wrap (`whitespace-nowrap`); give a column a width (`w-20`) to keep it steady from row
to row. A checkbox in a cell is lined up and loses the cell's right padding.

<<< ./demos/TableLicences.vue

<<< ./demos/TableEmptyState.vue

<<< ./demos/TableSortable.vue

:::
