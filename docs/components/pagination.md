---
title: Pagination
description: "The pages of a long list, under it: previous, the page numbers and next."
---

<script setup>
import PaginationBackups from "./demos/PaginationBackups.vue";
import PaginationSizes from "./demos/PaginationSizes.vue";
</script>

<Demo>
  <PaginationBackups />
</Demo>

Under a long table or list: how many rows the reader is looking at, then previous, the pages and
next. The first and the last page always show, the current one is outlined, and dots stand for the
pages in between. On a phone only previous, «Page 3 of 11» and next remain.

**When to use**

- A list too long for one page that the reader moves through or comes back to: backups, tickets,
  an audit log.
- Not for a short list: show all of it. Not for a feed read from the top: load more as the reader
  scrolls.

<div class="tips">

::: tip Do
- Put it right under the list it pages, lined up with it.
- Say how many there are in all, with the range, when the number helps.
:::

::: danger Don't
- Show it when everything fits on one page.
- Two of them, over and under the same list.
:::

</div>

## Small

<Demo>
  <PaginationSizes />
</Demo>

A smaller one for a dense panel or a list beside another.

::: details For developers

```ts
import { Pagination } from "@memento/ui/pagination";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `page` | `number` | The current page, from 1 (`v-model:page`). A page out of range shows as the nearest one. |
| `total` | `number` | How many items the list has in all. Required. |
| `pageSize` | `number` | How many a page holds (default 20). With `total`, it sets the number of pages. |
| `siblings` | `number` | Pages shown on each side of the current one (default 1). The row keeps one length as the page moves, so the buttons under the pointer do not jump. |
| `size` | `default` · `sm` | 32 px buttons (the default) or 28 px. |
| `showRange` | `boolean` | «21–40 of 214» before the pages (hidden on a phone). |
| `label` | `string` | The navigation's name (`aria-label`); name it after its list when a page has several. |
| `previousLabel`, `nextLabel` | `string` | The arrows' names. |
| `class` | | Merged last. |

| Event | Payload | When |
| --- | --- | --- |
| `update:page` | `number` | A page, previous or next was pressed. The app loads that page. |

A `<nav>` with a list of buttons, not links: the app keeps the page (in the URL's query if it wants
one). The current page has `aria-current="page"`; each number is named «Page 3» (OpenVue's
`aria.pageLabel`); the dots are hidden from screen readers. At an end, previous or next stays
focusable but does nothing (`aria-disabled`), so the focus is not thrown off the page.

Words come from the props, else the app's locale (OpenVue's own keys where it has the word):

| Key | English |
| --- | --- |
| `memento.pagination` | Pagination |
| `aria.previousPageLabel`, `aria.nextPageLabel` | Previous page, Next page (OpenVue's) |
| `aria.pageLabel` | Page {page} (OpenVue's) |
| `memento.pageRange` | {0}–{1} of {2} |
| `memento.pageOf` | Page {0} of {1} |

The table does not page by itself: hide `Pagination` with `v-if` when there is one page, and pass
the page to the query that fills the [Table](./table.html). `paginationItems(page, count, siblings)`
returns the row of pages and gaps, for a custom layout.

<<< ./demos/PaginationBackups.vue

<<< ./demos/PaginationSizes.vue

:::
