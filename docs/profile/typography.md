---
title: Typography
description: Inter, three weights, and the few sizes the apps use.
---

<script setup>
import TypeSpecimen from "./demos/TypeSpecimen.vue";
import TypeScale from "./demos/TypeScale.vue";
</script>

<Demo surface="card">
  <TypeSpecimen />
</Demo>

Memento IT writes in **Inter**: one family for headings, text and numbers. It is free (SIL Open
Font License), so anyone may install it, from [Google Fonts](https://fonts.google.com/specimen/Inter)
or [rsms.me/inter](https://rsms.me/inter/).

**Weights**

- Regular for text.
- Medium for labels, buttons and the name of a thing in a list.
- Semibold for headings.

## Sizes in the apps

<Demo>
  <TypeScale />
</Demo>

The apps are dense: body text is 14 px on a desktop and 15 px on a phone. One large heading per
page, the title; everything else is a step or two from the body.

<div class="tips">

::: tip Do
- Grey and smaller for what labels; the reader reads the values.
- Numbers that are compared down a column in the monospace face, so they line up.
:::

::: danger Don't
- A second heading as large as the page title.
- Capitals for emphasis, or a third weight beyond semibold.
:::

</div>

::: details For developers

The kit's stack is `'Inter Variable', -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
(`--font-sans` in `src/styles/theme.css`): Inter on every device, the system's face only if the
font file cannot load. Inter ships in the package (`fonts/inter-latin-wght-normal.woff2`, Latin, every
weight from 100 to 900, with its licence) and `theme.css` declares it, so an app loads nothing
else. `--font-mono` is the system's monospace; `code`, `kbd`, `.font-mono` get tabular figures.

| Class | Size / line height | Used for |
| --- | --- | --- |
| `text-xl` | 20 / 28 px | The page title, only |
| `text-lg` | 18 / 28 px | An empty state's title |
| `text-base` | 16 / 24 px | A section's `h2` |
| `text-sm` | 14 / 20 px | Body from `md` up, labels, controls |
| `text-xs` | 12 / 16 px | Meta lines, captions, group headings |
| `text-2xs` | 11 / 16 px | Badges, property labels (the kit's own) |
| `text-3xs` | 10 / 14 px | The smallest metadata (the kit's own) |

`text-2xs` and `text-3xs` are defined in `theme.css`'s `@theme` block. The body's size is set on
`body` (15 px, 14 px from 48 rem); the root stays at 16 px so `rem` keeps its meaning. `h1`–`h3`
are semibold with a slight negative tracking and balanced wrapping.

<<< ./demos/TypeScale.vue

:::
