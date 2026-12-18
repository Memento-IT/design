---
title: Monogram
description: "The small square at the start of a row that stands for a thing: its own logo, or its initials on a colour of its own."
---

<script setup>
import MonogramHues from "./demos/MonogramHues.vue";
import MonogramLogo from "./demos/MonogramLogo.vue";
import MonogramSizes from "./demos/MonogramSizes.vue";
</script>

<Demo>
  <MonogramHues />
</Demo>

Each company, project or repo gets a colour from its name, the same wherever it shows, so the eye
finds it in a list. The colours are soft: they tell things apart and mean nothing else. A red,
orange or blue square is never strong enough to read as broken, waiting or at work.

**When to use**

- At the start of a list's row, for things the reader tells apart by name: companies, projects,
  repos.
- With the thing's own logo, when it has one.

<div class="tips">

::: tip Do
- Take the colour from the thing's name, so it keeps it on every page.
- Keep the name beside the square: the square only helps the eye.
:::

::: danger Don't
- A colour picked to say something, like red for a problem: the status says that.
:::

</div>

## With a logo

<Demo>
  <MonogramLogo />
</Demo>

A thing with a logo of its own shows it in the square. If the picture does not load, the initials
take its place.

## Two sizes

<Demo>
  <MonogramSizes />
</Demo>

The size of a list's row, and a smaller one for a dense line: a menu, a picker.

::: details For developers

```ts
import { Monogram } from "@memento/ui/monogram";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `text` | `string` | The initials, or a name to take them from: its first two letters, upper case. Required. |
| `hue` | `number` | The tint, 0–360 (`.monogram` in theme.css). Derive it from the name with `hueOf(name)` (`@memento/ui/avatar`), so a thing keeps its colour everywhere, and a person (an [Avatar](./avatar.html)) and a thing get theirs the same way. Without it the square is grey. |
| `src` | `string` | An image URL, the thing's logo: `object-contain` on a neutral grey, so a transparent logo keeps its colours. If it fails to load (`error`), the tinted initials; a new `src` gets its own try. |
| `size` | `default` · `sm` | 28 px, a list's row (the default), or 20 px, a dense line. |
| `label` | `string` | Its accessible name (`role="img"`). Without it the square is `aria-hidden`, since the row's text names the thing. |
| `class` | | Merged last. |

| Slot | What goes in it |
| --- | --- |
| default | An icon in place of the initials. |

The letters are AA (4.5:1) on their square at every hue, in light and dark, and both colours stay
inside sRGB (`test/theme.spec.ts`). [List row](./list-row.html) draws one: its `monogram`,
`monogram-src` and `hue`.

<<< ./demos/MonogramHues.vue

<<< ./demos/MonogramLogo.vue

<<< ./demos/MonogramSizes.vue

:::
