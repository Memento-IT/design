---
title: Alert
description: A box at the top of a page or a section that says something the reader must know before going on.
---

<script setup>
import AlertVariants from "./demos/AlertVariants.vue";
</script>

<Demo>
  <AlertVariants />
</Demo>

A neutral box with a bold line and a sentence. The icon carries the colour, not the box: grey
for a note, orange when something waits on the reader, red when something is broken.

**When to use**

- Something about the whole page: a maintenance window, licences about to expire, a failed backup.
- Above the content it is about, not in the middle of a list.

<div class="tips">

::: tip Do
- One short bold line, then one sentence that says what to do.
- Pick the icon by meaning: orange waits on you, red is broken.
:::

::: danger Don't
- A tinted or coloured box: the page would shout.
- An alert for every small note. A one-line note is a [Callout](./callout.html).
:::

</div>

Alert and Callout look alike. An alert has a title and an icon you choose; a callout is a single
line with the status mark in front.

::: details For developers

```ts
import { Alert, AlertDescription, AlertTitle, alertVariants } from "@memento/ui/alert";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `variant` | `default` · `info` · `warning` · `destructive` | The icon's colour: none, grey, orange, red. The box stays neutral. |
| `class` | | Merged last. |

| Part | What it is |
| --- | --- |
| `Alert` | The box (OpenVue's Message, unstyled). An icon as its first child sits in its own column. |
| `AlertTitle` | The bold line. |
| `AlertDescription` | The sentence under it, grey. |

The box is `role="alert"` unless you give it another role. Give a message that is there when the
page loads `role="status"` (or `role="note"`), so screen readers do not interrupt the reader with
it; keep `alert` for one that appears because something just failed. Other attributes go on the
box.

<<< ./demos/AlertVariants.vue

:::
