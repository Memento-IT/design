---
title: Stat
description: One figure with its label, and how it changed.
---

<script setup>
import StatRow from "./demos/StatRow.vue";
import StatEmphasis from "./demos/StatEmphasis.vue";
</script>

<Demo>
  <StatRow />
</Demo>

A small grey label, the figure, and a grey line under it. A change since last time sits beside
the figure with an arrow. The change is grey: going up or down is not good or bad by itself. It is
orange when it waits on you, red when something is broken.

**When to use**

- A few figures a reader checks at a glance: open tickets, laptops, storage used.
- The one figure a page is about, larger ([below](#the-figure-a-page-is-about)).

<div class="tips">

::: tip Do
- Say what the figure counts and over what: «Open tickets», «This week».
- Orange or red only for a change that is a problem.
:::

::: danger Don't
- A row of big numbers at the top of every page.
- Green for good news: fine is grey.
:::

</div>

## The figure a page is about

<Demo>
  <StatEmphasis />
</Demo>

A step larger, in a [Card](./card.html) or bare. One per page at most.

::: details For developers

```ts
import { Stat, type StatTone, type StatTrend } from "@memento/ui/stat";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `label` | `string` | What the figure counts. |
| `value` | `string` · `number` | The figure, in `tabular-nums`. The `value` slot takes richer content. |
| `hint` | `string` | A grey line under it. |
| `delta` | `string` | The change, formatted by the app: «+12 %», «−3 h». |
| `trend` | `up` · `down` | The arrow before the change. It is decorative; screen readers hear the word (`memento.trend.up` / `memento.trend.down`, else «Up» / «Down»). |
| `tone` | `default` · `warning` · `destructive` | The change's colour: grey (default), orange, red. |
| `emphasis` | `boolean` | The page's main figure: `text-3xl` instead of `text-2xl`. |
| `class` | | Merged last. |

It has no box: put it bare in a grid, or in a `Card`'s `CardContent`.

<<< ./demos/StatRow.vue

<<< ./demos/StatEmphasis.vue

:::
