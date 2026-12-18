---
title: Collapsible
description: "A line that folds something open in place under it: a config, a draft, the table behind a chart."
---

<script setup>
import CollapsibleConfig from "./demos/CollapsibleConfig.vue";
import CollapsibleCount from "./demos/CollapsibleCount.vue";
</script>

<Demo>
  <CollapsibleConfig />
</Demo>

A quiet grey line with a chevron. Pressed, it turns and the details slide open under it; pressed
again, they fold away. The page around it stays as it is.

**When to use**

- A detail most readers skip: a config, a log, the draft behind a summary.
- The same numbers as a table, under the chart that shows them.

<div class="tips">

::: tip Do
- Say what opens: «Show the runner's config», not «More».
- Put a count after the words when it folds a list.
:::

::: danger Don't
- Fold what the reader needs to act: keep it open on the page.
- Several in a row where one should close the others: that is an [Accordion](./accordion.html).
:::

</div>

## With a count

<Demo>
  <CollapsibleCount />
</Demo>

The count says how many are inside, folded or not.

::: details For developers

```ts
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@memento/ui/collapsible";
```

**Collapsible**, the root. It draws nothing of its own (a `div`, with `data-state`).

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model:open` | `boolean` | The state, kept by the caller. Without it the root keeps its own. |
| `default-open` | `boolean` | Open at first, when the root keeps its own state. |
| `disabled` | `boolean` | The trigger does nothing (and a native trigger is `disabled`). |
| `as` | `string` | The root's element: `section`, … Default `div`. |
| `class` | | Merged last. |

**CollapsibleTrigger**, a `button` with `aria-expanded` and `aria-controls`: the grey line with
the chevron, its words in the default slot.

| Prop | Type | What it does |
| --- | --- | --- |
| `as-child` | `boolean` | Lends the behaviour and the ARIA to your own button (no chevron, no look). |
| `class` | | Merged last. |

**CollapsibleContent**, what folds. It grows to its height and back (a one-row grid from `0fr` to
`1fr`, `--motion-base`; instant under reduced motion). Folded, it is not rendered.

| Prop | Type | What it does |
| --- | --- | --- |
| `force-mount` | `boolean` | Keeps it in the page while folded, hidden: what was typed in it is kept. |
| `class` | | On the box inside the fold, so its padding folds with it. |

While it closes it is `inert`, so the focus cannot land in what is leaving. The root's and the
trigger's slots get `{ open }`.

<<< ./demos/CollapsibleConfig.vue

<<< ./demos/CollapsibleCount.vue

:::
