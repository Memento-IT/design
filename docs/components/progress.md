---
title: Progress
description: "A bar that fills as a task gets done, so the reader sees how far it has got."
---

<script setup>
import ProgressTones from "./demos/ProgressTones.vue";
import ProgressUpload from "./demos/ProgressUpload.vue";
import ProgressStates from "./demos/ProgressStates.vue";
</script>

<Demo>
  <ProgressUpload />
</Demo>

A grey track that fills in blue, the product at work, as the task goes on. The percentage can
sit beside it.

**When to use**

- A task you can count: files copied, mailboxes moved, laptops updated.
- A long task the reader waits on, so they can tell it is moving.

<div class="tips">

::: tip Do
- Say what is under way, above the bar, with the count in words: «3 of 12».
- Keep it on the page until the task is done, then say it is done.
:::

::: danger Don't
- A bar for how full something is (licences in use, disk space): that is not a task.
- A bar for a short wait you cannot count: that is a [Spinner](./spinner.html).
:::

</div>

## Before it can count

<Demo>
  <ProgressStates />
</Demo>

When the task has started but its size is not known yet, a short segment slides along the track.
The thin bar suits a row or a card.

## When it asks something

<Demo>
  <ProgressTones />
</Demo>

Blue while it is under way. Orange when it asks something of the reader (a budget nearly spent),
red when it has gone past its end (a budget overrun). The words beside it say so too.

## Progress, spinner or skeleton

- **Progress**: a task you can count, so the reader sees how far it has got.
- **Spinner**: something on its way, with no way to say how far it has got.
- **Skeleton**: content that is coming, drawn in its shape.

::: details For developers

```ts
import { Progress } from "@memento/ui/progress";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `value` | `number \| null` | How far it has got, from 0 to `max`. Without it (or `null`) the bar is indeterminate. |
| `max` | `number` | The scale. Default `100`. |
| `label` | `string` | Its name. Else `aria-labelledby` (passed to the bar), else the locale's `memento.progress`, else «Progress». |
| `value-text` | `string` | What a screen reader says for the value: «3 of 12 folders». |
| `show-value` | `boolean` | The percentage beside the bar, mono. Not while indeterminate. |
| `size` | `sm` · `default` | 4 or 8px high. |
| `tone` | `default` · `success` · `warning` · `destructive` | The fill: blue, green, orange, red. `success` is for an app that tints its statuses (a budget within bounds), as a soft [Badge](./badge.html). |
| `class` | | On the row around the bar and the percentage. |

A native `role="progressbar"` with `aria-valuenow`, `-valuemin` and `-valuemax` (none while
indeterminate). Other attributes go on the bar. The fill moves in `--motion-base`; the sliding
segment keeps moving under reduced motion, slower. Not on OpenVue's ProgressBar: it fixes the
maximum at 100, announces a value while indeterminate and puts the number inside the fill.

<<< ./demos/ProgressUpload.vue

<<< ./demos/ProgressStates.vue

:::
