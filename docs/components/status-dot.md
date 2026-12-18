---
title: Status dot
description: A small mark for the state of a thing, always with its word. It carries the kit's colour rule.
---

<script setup>
import StatusDotAll from "./demos/StatusDotAll.vue";
import StatusDotInUse from "./demos/StatusDotInUse.vue";
</script>

<Demo>
  <StatusDotAll />
</Demo>

Seven states, each a shape and a colour. The colour has three meanings and no others, so a page
needs no legend:

- **Blue**: the product is at work on it.
- **Orange**: it waits on you.
- **Red**: it is broken or blocked.
- **Grey**: everything else. Done and fine are grey, not green: nothing to look at.

The shape says it too (a spinner, a check, a cross), so the mark reads without colour.

**When to use**

- The state of a run, a backup, a ticket, a server: in a list's row, a page's header, a callout.

<div class="tips">

::: tip Do
- A mark and a word: «Failed», «Waiting on you».
- Keep orange for what a person must do, and only that.
:::

::: danger Don't
- Green for done: done is grey.
- The mark alone, or the colour alone, where the reader must know the state.
:::

</div>

## In a line and in a list

<Demo>
  <StatusDotInUse />
</Demo>

Beside its word in running text, and at the start of a list's rows. In a list of many moving
things, the running mark can hold still (a half-filled ring) so the list is not a wall of
spinners.

::: details For developers

```ts
import { StatusDot, STATUSES, type Status } from "@memento/ui/status-dot";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `status` | `running` · `waiting` · `queued` · `done` · `failed` · `blocked` · `idle` | The state. Required. |
| `label` | `string` | Its accessible name; by default the app's locale (`memento.status.running` …, see [Words](../foundations/words.html)), else the English word («Running»). |
| `decorative` | `boolean` | Hidden from screen readers: use it when the word is beside the mark, so the state is not heard twice. |
| `still` | `boolean` | `running` as a half-filled ring instead of a spinner. |
| `class` | | Merged last. |

A 16 px `role="img"` with an `aria-label`, unless `decorative`. Tones: `running` `text-info`,
`waiting` `text-warning`, `failed` and `blocked` `text-destructive`, the rest
`text-muted-foreground`. `STATUSES` lists the seven in order. `ListRow`'s `status` and
`Callout`'s `status` draw this mark.

<<< ./demos/StatusDotAll.vue

<<< ./demos/StatusDotInUse.vue

:::
