---
title: Callout
description: A one-line note above a page's content, with a status mark that carries the colour.
---

<script setup>
import CalloutStatuses from "./demos/CalloutStatuses.vue";
</script>

<Demo>
  <CalloutStatuses />
</Demo>

A quiet box with the status mark on the left: a plain note, the product at work (blue), something
that waits on you (orange), something broken (red). The box itself stays neutral, so a page of
them does not shout.

**When to use**

- A note, a warning or an error about what the page shows.
- A state the reader should see before the content: a sync under way, an approval waiting.

<div class="tips">

::: tip Do
- Say it in one or two sentences, with what to do next.
- Let the mark carry the colour.
:::

::: danger Don't
- A tinted box. A tinted box is only for a confirm step, where the stakes are the point.
- A callout for the state of one row: that is a [Status dot](./status-dot.html) and a word.
:::

</div>

::: details For developers

```ts
import { Callout } from "@memento/ui/callout";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `status` | `idle` · `running` · `waiting` · `queued` · `done` · `failed` · `blocked` | The mark in front (a [Status dot](./status-dot.html)). Default `idle`, a plain note. |
| `class` | | Merged last. |

The default slot is the text. The mark is decorative: the words say it. The callout has no role
of its own; give it `role="alert"` for an error that has just appeared, `role="status"` for news
that should be read out politely. Other attributes go on the box.

<<< ./demos/CalloutStatuses.vue

:::
