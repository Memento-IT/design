---
title: Spinner
description: "A small turning ring: something is on its way and we cannot say how far it has got."
---

<script setup>
import SpinnerLoading from "./demos/SpinnerLoading.vue";
import SpinnerSizes from "./demos/SpinnerSizes.vue";
</script>

<Demo>
  <SpinnerLoading />
</Demo>

A thin grey ring that turns, beside the words that say what is loading. It is blue only when it
is the product at work, such as a sync Atlas is running.

**When to use**

- Something short is loading and you cannot draw its shape yet.
- A task under way whose end you cannot measure.

<div class="tips">

::: tip Do
- Say what is loading, beside it: «Loading the servers…».
- Grey by default; blue only for the product at work.
:::

::: danger Don't
- A spinner for content whose shape you know: draw a [Skeleton](./skeleton.html).
- A spinner for a task you can count: show a [Progress](./progress.html) bar.
- Your own spinner in a button: the [Button](./button.html) has one.
:::

</div>

## Sizes

<Demo>
  <SpinnerSizes />
</Demo>

Small beside a line of text, the default in a row, large in the middle of an empty panel.

## Spinner, progress or skeleton

- **Skeleton**: content is coming and you know its shape (a list, a card).
- **Spinner**: something is on its way and you cannot say how far it has got.
- **Progress**: a task you can count (files copied, laptops updated), so the reader sees how far
  it has got.

::: details For developers

```ts
import { Spinner } from "@memento/ui/spinner";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `label` | `string` | Its name for screen readers. Default: the locale's `memento.loading`, else «Loading». |
| `size` | `sm` · `default` · `lg` | 16, 20 or 32px. |
| `tone` | `muted` · `info` | Grey (default), or blue for the product at work. |
| `decorative` | `boolean` | Hidden from screen readers, for a place that already says it (words beside it, an `aria-busy` container). |
| `class` | | Merged last. |

A `role="status"` with the name, around lucide's LoaderCircle. Under reduced motion it keeps
turning, slower (`data-keep-motion`): a still ring would say nothing is happening. A loading
[Button](./button.html) draws its own; do not put a Spinner in one.

<<< ./demos/SpinnerLoading.vue

<<< ./demos/SpinnerSizes.vue

:::
