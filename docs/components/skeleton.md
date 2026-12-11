---
title: Skeleton
description: Grey shapes where content is about to appear, so the page does not jump when it arrives.
---

<script setup>
import SkeletonList from "./demos/SkeletonList.vue";
import SkeletonCard from "./demos/SkeletonCard.vue";
</script>

<Demo>
  <SkeletonList />
</Demo>

A soft grey block that pulses gently, drawn in the shape of what is loading: a row of a list, a
line of text, an avatar.

**When to use**

- A list, a card or a panel whose content is on its way and whose shape you know.
- Not for an action under way (a save, a sync): that is the button's spinner.

<div class="tips">

::: tip Do
- Draw the shape of the real content: as many rows, the same heights.
- Swap the placeholders for the content in one go.
:::

::: danger Don't
- A skeleton for something that loads in a blink: it only flickers.
- A skeleton for an empty result: say it is empty ([Empty](./empty.html)).
:::

</div>

## In place of a card

<Demo>
  <SkeletonCard />
</Demo>

The placeholder takes the room the content will take, so nothing below it moves.

::: details For developers

```ts
import { Skeleton } from "@memento/ui/skeleton";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `class` | | Its size and shape: `h-4 w-1/2`, `size-7 rounded-md`. It has no size of its own. |

A block on OpenVue's Skeleton, unstyled: `animate-pulse rounded-md bg-foreground/8`. It is
`aria-hidden`; tell screen readers what is loading on the container (`aria-busy`, a `role="status"`
with a label). The pulse stops under reduced motion.

<<< ./demos/SkeletonList.vue

<<< ./demos/SkeletonCard.vue

:::
