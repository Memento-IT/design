---
title: Logo
description: The Memento IT logo in its four files, where each one goes, and the three things never to do with it.
---

<script setup>
import LogoSet from "./demos/LogoSet.vue";
import LogoClearSpace from "./demos/LogoClearSpace.vue";
import LogoDont from "./demos/LogoDont.vue";
</script>

<Demo flush>
  <div class="p-4"><LogoSet /></div>
</Demo>

Two shapes, each in blue and in white. The horizontal logo, the mark and the name, is the
default. The mark alone goes where the name is already said, or where there is no room for it.

**Which file**

- On white or a light ground: the blue.
- On a dark ground: the white.

## Clear space

<Demo>
  <LogoClearSpace />
</Demo>

Leave room around the logo: nothing closer than a quarter of its height, on every side. Never
place it smaller than it can be read.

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
| `mementoit-horizontal-blue.svg` | The default, 400 × 106 |
| `mementoit-horizontal-white.svg` | On a dark ground |
| `mementoit-mark-blue.svg` | The mark, 106 × 106 |
| `mementoit-mark-white.svg` | The mark on a dark ground |
| `mementoit-og.svg` | A 1200 × 630 share image (the mark on a pale blue gradient) |

`profil/tokens.json` lists them under `logo`. In an app that has a dark theme, show the blue in
light and the white in dark (`dark:hidden` / `hidden dark:block`), as this site's menu does.

<<< ./demos/LogoSet.vue

:::
