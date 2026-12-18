---
title: Card
description: A white panel with a fine edge, for a group of settings or a panel that stands on its own.
---

<script setup>
import CardSettings from "./demos/CardSettings.vue";
import CardPanel from "./demos/CardPanel.vue";
</script>

<Demo>
  <CardSettings />
</Demo>

A panel a step lighter than the page, with a fine edge and rounded corners: a title, a line under
it, the content, and its buttons at the bottom.

**When to use**

- A group of settings that are saved together.
- A panel that stands on its own beside the page's content: a contact, a summary, a figure.
- Not around a list: a list is rows with a fine line between them, and no box.

<div class="tips">

::: tip Do
- One card per group of settings, its Save at its foot.
- Leave the card plain: the content carries the page.
:::

::: danger Don't
- A card around a list, or a card for every row.
- A card inside a card.
:::

</div>

## A panel on its own

<Demo>
  <CardPanel />
</Demo>

One action can sit at the top right, beside the title.

::: details For developers

```ts
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@memento/ui/card";
```

| Part | Props | What it is |
| --- | --- | --- |
| `Card` | `class` | The panel: `bg-card`, `border`, `rounded-xl`, `shadow-xs`, 20 px above and below its parts. |
| `CardHeader` | `class` | The title and description; a grid with a column for `CardAction` when there is one. |
| `CardTitle` | `as` (default `h3`), `class` | The title, `text-base font-semibold`. `as="h2"` when the card is a section of its own. |
| `CardDescription` | `class` | A grey line under the title (`<p>`). |
| `CardAction` | `class` | One action at the header's top right. |
| `CardContent` | `class` | The content, padded to the card's edge. |
| `CardFooter` | `class` | The buttons, in a row; `justify-end` for a form's Save. |

Every part takes `class`, merged last. A `border-b` on `CardHeader` or a `border-t` on `CardFooter`
adds the padding a rule needs.

<<< ./demos/CardSettings.vue

<<< ./demos/CardPanel.vue

:::
