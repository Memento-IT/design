---
title: Tokens
description: Every named value of the kit, read from its stylesheet, with its value in the light and the dark theme.
---

<script setup>
import { data } from "./tokens.data";
import TokenColours from "./demos/TokenColours.vue";
</script>

The kit's colours, sizes and layers have names. A component uses the name, never the value, so a
theme or a fix changes one line. This page is read from the kit's stylesheet when the site is
built: it is always the current list.

## Colours

<Demo flush>
  <div class="p-4"><TokenColours /></div>
</Demo>

What each one means is on [Colours](../profile/colours.html). In Tailwind each is a colour by
the same name: `bg-card`, `text-muted-foreground`, `border-border`, `ring-ring`.

## Brand

| Token | Value |
| --- | --- |
<tr v-for="t in data.brand" :key="t.name"><td><code>{{ t.name }}</code></td><td><code>{{ t.light }}</code></td></tr>

See [Theme](./theme.html).

## Stacking

| Token | Value |
| --- | --- |
<tr v-for="t in data.stacking" :key="t.name"><td><code>{{ t.name }}</code></td><td><code>{{ t.light }}</code></td></tr>

See [Stacking](./stacking.html).

## Type, radius and motion

| Token | Value |
| --- | --- |
<tr v-for="t in data.theme" :key="t.name"><td><code>{{ t.name }}</code></td><td><code>{{ t.light }}</code></td></tr>

One radius drives the rest: `rounded-lg` is a control's (buttons, fields, menus), `rounded-xl` a
panel's (dialogs, sheets, cards).

When the reader's device asks for reduced motion, every animation and transition stops at once,
except in a part the app marks as keeping its motion: where the motion is the content (a
broadcast's on-air graphics), not the interface. A dialog or a sheet, and the dimming behind it,
fade in place instead of sliding or growing: a panel over the whole page appearing in one frame is a
jolt, not less motion.

::: details For developers

The tokens are in `src/styles/theme.css`: the colours under `:root, .light` and `.dark`, mapped
to Tailwind in `@theme inline` (`--color-card: var(--card)`), so a utility follows the theme
class at run time. `.light` pins a subtree to the light theme inside a dark page; the `dark:`
variant does not apply inside it.

Reduced motion (`prefers-reduced-motion: reduce`) sets every element's animation and transition
to 0.01 ms, `!important`, in the base layer: an app's own CSS cannot win it back, not even
unlayered. An element with `data-reduced-motion="fade"` (the panel and the backdrop of every
dialog and sheet) fades in 200 ms instead, with nothing moving. An element with `data-keep-motion`
and everything inside it are left out:

```html
<section data-keep-motion><!-- graphics that move whatever the setting --></section>
```

The `--chart-*` colours are for charts and were checked together (lightness, chroma, colour-blind
separation of neighbours, contrast on both surfaces): change one and check them again.
`--scrim` is behind a dialog or a sheet from the bottom (40% black), `--scrim-beside` behind a
sheet from the side (20%, read against the page beside it), the same in both themes. `--logo-from`, `--logo-to` and
`--logo-mark` draw Atlas's mark.

This page reads the file with a VitePress data loader (`docs/foundations/tokens.data.ts`).

:::
