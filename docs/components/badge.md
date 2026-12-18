---
title: Badge
description: A short word beside a name. Its colour follows the kit's rule; most badges are only a word in a colour.
---

<script setup>
import BadgeVariants from "./demos/BadgeVariants.vue";
import BadgeInRow from "./demos/BadgeInRow.vue";
import BadgeSoft from "./demos/BadgeSoft.vue";
</script>

<Demo center>
  <BadgeVariants />
</Demo>

The filled blue badge marks something new; the outlined one is a plain tag (a system, a type). The
others are words in their colour, without a box: grey when fine or done, blue at work, orange
waiting on you, red broken.

**When to use**

- A state or a tag beside a name: a server's system, a licence's state.
- A count or a short label, one or two words.

<div class="tips">

::: tip Do
- Grey for done and fine. Green is not a state colour in the kit.
- Keep it to one or two words.
:::

::: danger Don't
- A badge as a button. It does nothing when pressed.
- Colour alone. The word must say it too.
:::

</div>

## In a list

<Demo>
  <BadgeInRow />
</Demo>

In a row the state goes in a fixed-width column on the right, so the words line up from row to
row.

## Soft

<Demo center>
  <BadgeSoft />
</Demo>

A tinted pill with a dot, for an app whose lists are read by the colour of their states. Here
green is done. Use it in such an app only, and the same way on every screen: the kit's own pages
keep the word in its colour.

::: details For developers

```ts
import { Badge, badgeVariants } from "@memento/ui/badge";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `variant` | `default` · `outline` · `secondary` · `success` · `info` · `warning` · `destructive` | `default` is filled blue, `outline` a hairline box; the rest are coloured words. `success` is grey, as `secondary`. |
| `soft` | `boolean` | The tinted pill with a dot: the variant's colour at 14% under its word (`--*-soft`, AA in both themes); `success` is green, `secondary` grey. `badgeSoftVariants({ variant })` gives its classes. |
| `as-child` | `boolean` | Lends the look to the one child (a link). |
| `as` | `string \| Component` | Accepted for old call sites; the badge is always a `<span>`. |
| `class` | | Merged last. |

The default slot is the text; an icon in it is 12 px. `badgeVariants({ variant })` gives the
classes for another element. A badge's text is 11 px (`text-2xs`) with tabular figures.

<<< ./demos/BadgeVariants.vue

<<< ./demos/BadgeInRow.vue

<<< ./demos/BadgeSoft.vue

:::
