---
title: Logo
description: The Memento IT logo (the 2026 pack), which file goes where, its clear space, and the three things never to do with it.
---

<script setup>
import LogoSet from "./demos/LogoSet.vue";
import LogoClearSpace from "./demos/LogoClearSpace.vue";
import LogoDont from "./demos/LogoDont.vue";
</script>

<Demo flush>
  <div class="p-4"><LogoSet /></div>
</Demo>

Two shapes, each in blue and in white, from the 2026 logo pack. The horizontal logo, the mark and
the name, is the default. The mark alone goes where the name is already said, or where there is no
room for it. The white is the head alone: since 2026 it has no disc behind it.

**Which file**

- On white or a light ground: the blue.
- On a dark ground: the white.

## Clear space

<Demo>
  <LogoClearSpace />
</Demo>

Leave room around the logo: nothing closer than half the mark's width, about 0.45 of the logo's
height, on every side. The pack's framed files (blue on white, white on blue) have exactly that
margin built in, so use them where the logo sits on a plain panel of its own. Never place it
smaller than it can be read.

## Don't

<Demo>
  <LogoDont />
</Demo>

- Never redraw it, rearrange it or set the name in another font.
- Never recolour it: blue or white, nothing else.
- Never stretch or squash it: scale it as a whole.

::: details For developers

The files are in the package, under `logo/`:

```ts
import logo from "@memento/ui/logo/mementoit-horizontal-blue.svg";
```

| File | |
| --- | --- |
| `mementoit-horizontal-blue.svg` | The default, 389 × 94, no margin |
| `mementoit-horizontal-white.svg` | On a dark ground, 364 × 94 (narrower: no disc) |
| `mementoit-mark-blue.svg` | The mark, 85 × 94 |
| `mementoit-mark-white.svg` | The mark on a dark ground, 59 × 93 |
| `mementoit-horizontal-blue-on-white.svg` | The horizontal logo on a white panel, clear space included |
| `mementoit-horizontal-white-on-blue.svg` | The white on a brand-blue panel, clear space included |
| `mementoit-mark-blue-on-white.svg` | The mark on a white square: an app or avatar icon |
| `mementoit-mark-white-on-blue.svg` | The white mark on a blue square: an app or avatar icon |
| `mementoit-og.svg` | A 1200 × 630 share image (the mark on a pale blue gradient) |

The marks are taller than they are wide: size them by height (`h-7 w-auto`), not as a square.
`profil/tokens.json` lists them under `logo`. In an app that has a dark theme, show the blue in
light and the white in dark (`dark:hidden` / `hidden dark:block`), as this site's menu does.

<<< ./demos/LogoSet.vue

:::
