---
title: Avatar
description: "A person's round picture, or their initials on a colour of their own."
---

<script setup>
import AvatarPeople from "./demos/AvatarPeople.vue";
import AvatarSizes from "./demos/AvatarSizes.vue";
import AvatarGroupWatchers from "./demos/AvatarGroupWatchers.vue";
</script>

<Demo>
  <AvatarPeople />
</Demo>

A person is a circle: their picture, or the first letters of their first and last name. The colour
comes from the name, the same on every page, and it is the [monogram](./monogram.html)'s soft
palette: it tells people apart and means nothing else.

**When to use**

- Next to a person's name: who a ticket is assigned to, who wrote a comment, who is signed in.
- Round for people, square for things: a company or a project takes the
  [Monogram](./monogram.html).

<div class="tips">

::: tip Do
- Keep the name beside the circle: the circle only helps the eye.
- Take the colour from the person's name, so it never changes.
:::

::: danger Don't
- A colour picked to say something, like red for someone who is away: a status says that.
- A circle for a company, or a square for a person.
:::

</div>

## Four sizes

<Demo>
  <AvatarSizes />
</Demo>

The smallest for a dense line (a menu, a picker), the default for a list's row, the larger two for
a person's own page or a profile card.

## Several people

<Demo>
  <AvatarGroupWatchers />
</Demo>

People together overlap, each with a thin edge of the page's colour. Past a few, a grey «+3» stands
for the rest.

::: details For developers

```ts
import { Avatar, AvatarGroup, hueOf } from "@memento/ui/avatar";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `name` | `string` | The person's name. The initials are the first letter of its first and last word, upper case; `?` when it is empty (on grey). Required. |
| `src` | `string` | Their picture, `object-cover` in the circle. If it fails to load (`error`), the initials; a new `src` gets its own try. |
| `hue` | `number` | The tint, 0–360. Without it, `hueOf(name)`. |
| `size` | `sm` · `default` · `lg` · `xl` | 20, 28 (the default), 40 or 48 px. |
| `label` | `string` | Its accessible name (`role="img"`). Without it the circle is `aria-hidden`, since the name is beside it. |
| `class` | | Merged last. |

| `AvatarGroup` prop | Type | What it does |
| --- | --- | --- |
| `max` | `number` | How many avatars show; the rest become a «+N» chip, named «N more» (`memento.avatarMore`, `moreLabel`). |
| `size` | as `Avatar` | The size of the avatars that set none, and of the chip. |
| `label` | `string` | Names the group as one picture (`role="img"`), its avatars silent: «Ingrid Berg, Ola Dahl and 3 more». |
| `moreLabel` | `string` | The chip's name, `{0}` the count. Default from the locale, else «{0} more». |
| `class` | | Merged last. Each avatar gets a ring of `--background`; on a card, `class="*:ring-card"`. |

`hueOf(text)` is the hash behind the colour (0–359, the same for the same text on every page and
in every release). Give it to a [Monogram](./monogram.html)'s `hue` too, so a company's square and
its people's circles are coloured the same way. `initialsOf(name)` gives the letters.

The tint is the monogram's (`.monogram`, `--mono-h`): the letters are AA (4.5:1) on it at every
hue, in light and dark. Never white letters on a strong colour.

<<< ./demos/AvatarPeople.vue

<<< ./demos/AvatarSizes.vue

<<< ./demos/AvatarGroupWatchers.vue


`identityColor(name)` gives the same identity as a solid colour, for a mark with no text: a
project's dot in a table, a chip's dot, a bar. Its hue is `hueOf(name)`, at the theme's
`--identity-l` and `--identity-c`, 3:1 on the card at every hue in both themes:

```vue
<span class="size-2 rounded-full" :style="{ backgroundColor: identityColor(project.id) }" />
```

:::
