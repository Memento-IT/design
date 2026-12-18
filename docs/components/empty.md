---
title: Empty
description: What a list or a page shows when it has nothing to show, and the way to its first item.
---

<script setup>
import EmptyFirstUse from "./demos/EmptyFirstUse.vue";
import EmptySearch from "./demos/EmptySearch.vue";
</script>

<Demo>
  <EmptyFirstUse />
</Demo>

An icon, a title, a sentence and, when there is one, the action that fills the list. Centred in
the space the list would take.

**When to use**

- A list with nothing in it yet.
- A search or a filter that matches nothing (the quiet form below).

<div class="tips">

::: tip Do
- Say what is missing and how to add it: «No servers yet», «Add a server».
- The quiet form, without icon or button, when a search finds nothing.
:::

::: danger Don't
- A blank space or a lone «No data».
- An empty state for an error. A list that failed to load is an [Error state](./error-state.html).
:::

</div>

## Nothing matches

The compact form: in a card, a panel, a picker's list, or for a search that finds nothing.

<Demo>
  <EmptySearch />
</Demo>

::: details For developers

```ts
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@memento/ui/empty";
```

| Part | Props | What it is |
| --- | --- | --- |
| `Empty` | `size`: `default` · `sm`, `class` | The centred column. `sm` is the compact form, for a search that finds nothing, a card, a panel or a picker's list. Dashed edge only with `border`. |
| `EmptyHeader` | `class` | Holds the media, the title and the description. |
| `EmptyMedia` | `variant`: `default` · `icon` | An image, or an icon on a grey tile (`icon`). |
| `EmptyTitle` | `as`, `class` | The title, 18 px: an `h2` by default, as it stands in for the content; `as="h3"` inside a section. |
| `EmptyDescription` | `class` | The sentence; links in it are underlined. |
| `EmptyContent` | `class` | The action under it. |

Every part takes `class`, merged last. `emptyMediaVariants` is exported for another element.

<<< ./demos/EmptyFirstUse.vue

<<< ./demos/EmptySearch.vue

:::
