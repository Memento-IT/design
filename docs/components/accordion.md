---
title: Accordion
description: "A stack of sections that fold, where opening one closes the others."
---

<script setup>
import AccordionSettings from "./demos/AccordionSettings.vue";
import AccordionMultiple from "./demos/AccordionMultiple.vue";
</script>

<Demo>
  <AccordionSettings />
</Demo>

Rows with a soft line between them, no box. Each row's title opens what is under it, and the row
that was open folds away, so the reader sees one section at a time.

**When to use**

- A page of settings or facts in a few groups, read one group at a time.
- Questions and answers on a help page.

<div class="tips">

::: tip Do
- Title each row by what it holds, short: «Backups», «Licences».
- Open the row the reader most likely came for.
:::

::: danger Don't
- Fold a form the reader has to fill in full: they lose what is in the closed rows.
- One row on its own: that is a [Collapsible](./collapsible.html).
:::

</div>

## Several open at once

<Demo>
  <AccordionMultiple />
</Demo>

For questions and answers, opening one need not close the others. A row that cannot open yet is
greyed out.

::: details For developers

```ts
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@memento/ui/accordion";
```

On OpenVue's Accordion, unstyled: it gives the state and the keyboard (↑ ↓, Home and End between
the triggers; Enter and Space fold).

**Accordion**, the list (the `rows` hairline between its items).

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string \| number \| (string \| number)[] \| null` | The open item's `value`; an array of them with `multiple`. `null` when none is open. |
| `default-value` | same | The open item at first, when the accordion keeps its own state. |
| `multiple` | `boolean` | Several items can be open at once. |
| `class` | | Merged last. |

**AccordionItem**: `value` (required, names it in the `v-model`), `disabled`, `class`.

**AccordionTrigger**: the header, a heading wrapping the button (`aria-expanded`, `aria-controls`),
the chevron at its end. Its words, and a count after them, in the default slot.

| Prop | Type | What it does |
| --- | --- | --- |
| `level` | `2`–`6` | The heading's level, to fit the page's outline. Default `3`. |
| `class` | | On the button. |

**AccordionContent**: a `region` named by its trigger. It folds with the
[Collapsible](./collapsible.html)'s motion and stays in the page while folded, hidden and `inert`.
`class` is on the box inside the fold (default `pb-3 text-sm`).

<<< ./demos/AccordionSettings.vue

<<< ./demos/AccordionMultiple.vue

:::
