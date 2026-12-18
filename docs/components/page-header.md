---
title: Page header
description: The top of every page — its title, one line about it and the page's actions — the same on every page.
---

<script setup>
import PageHeaderDetail from "./demos/PageHeaderDetail.vue";
import PageHeaderList from "./demos/PageHeaderList.vue";
</script>

<Demo>
  <PageHeaderDetail />
</Demo>

The page's title, the one large heading on the page, a line under it that says what the page is,
and the page's actions on the right. A page about one thing shows its state under the title. Where
there is no room beside the title, the actions go under it.

**When to use**

- At the top of every page, so every page starts alike.
- On a page about one thing, with its state under the title ([Property list](./property-list.html)).

<div class="tips">

::: tip Do
- One primary action, the blue button, and at most one or two quiet ones beside it.
- A lead of one line: what the page is, not how to use it.
:::

::: danger Don't
- A second large heading further down the page.
- A back link on a desktop: the trail in the top bar is the way back.
:::

</div>

## The way back, on a phone

On a phone the top bar shows only the current page, so a page about one thing gets a link back
to the page above it, over the title. It is tall enough for a thumb, and it hides on a desktop:
narrow this window to see it in the example above.

## A lead with a link in it

<Demo>
  <PageHeaderList />
</Demo>

When the line under the title needs a link, the page writes the line itself.

::: details For developers

```ts
import { PageHeader, type PageHeaderBack } from "@memento/ui/page-header";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The page's `h1` (`text-xl`, the only one on the page). |
| `lead` | `string` | One grey line under the title. |
| `back` | `{ label: string; to?: RouteLocationRaw; href?: string }` | The way up, shown below `md` only (`md:hidden`), 44 px tall. A `RouterLink` with `to`, an `<a>` with `href`. |
| `class` | | Merged last. No outer margin: the page's column spaces it (`gap-5` under the header, as the [Page layout](../patterns/layout.html) pattern does). |

| Slot | What it holds |
| --- | --- |
| default | The page's actions, on the right; they wrap under the title when there is no room. |
| `lead` | A lead a plain string cannot be (a link in it), after `lead`. |
| `below` | A detail page's state under the title: a `PropertyList`. |

`back.to` needs vue-router, the kit's optional peer, as the Breadcrumb does.

<<< ./demos/PageHeaderDetail.vue

<<< ./demos/PageHeaderList.vue

:::
