---
title: Colours
description: Memento IT's blue and its neutrals, with their codes, and the three meanings colour has in the apps.
---

<script setup>
import tokens from "../../profil/tokens.json";
import ColourRule from "./demos/ColourRule.vue";
import ColourTokens from "./demos/ColourTokens.vue";

/** Each colour's name; its use is the profile's own words (tokens.json). */
const NAMES = {
    brand: "Memento blue",
    brand600: "Blue 600",
    brand700: "Blue 700",
    brand100: "Blue 100",
    brand050: "Blue 50",
    ink: "Ink",
    inkSoft: "Soft ink",
    muted: "Muted",
    line: "Line",
    surface: "White",
    surfaceAlt: "Pale grey"
};
const rgb = hex => [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16)).join(", ");
const swatch = key => {
    const colour = tokens.color[key];
    return { key, name: NAMES[key], use: colour.use, hex: colour.hex, values: [{ label: "HEX", value: colour.hex }, { label: "RGB", value: rgb(colour.hex) }] };
};
const blues = ["brand", "brand600", "brand700", "brand100", "brand050"].map(swatch);
const neutrals = ["ink", "inkSoft", "muted", "line", "surface", "surfaceAlt"].map(swatch);
</script>

## Blue

<div class="not-doc grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
  <Swatch v-for="c in blues" :key="c.key" :color="c.hex" :name="c.name" :use="c.use" :values="c.values" />
</div>

Memento blue is the brand. It marks the logo and the one main action; its lighter and darker
steps are for its hover, its text on pale grounds and quiet blue bands.

## Neutrals

<div class="not-doc grid grid-cols-2 gap-3 sm:grid-cols-3">
  <Swatch v-for="c in neutrals" :key="c.key" :color="c.hex" :name="c.name" :use="c.use" :values="c.values" />
</div>

Text in ink, secondary text in soft ink, hairlines in line. Click a code to copy it.

::: danger Don't
Use the muted grey for text on a grey ground: it is too faint there. Keep it for captions on white.
:::

## What colour means in the apps

<Demo surface="card">
  <ColourRule />
</Demo>

Colour has three meanings and no others, so a page needs no legend:

- **Blue** is the product at work, and what you can act with.
- **Orange** waits on you.
- **Red** is broken or urgent.

Done and fine are grey, not green. A colour never says it alone: a mark and a word go with it.

## The apps' colours

<Demo>
  <ColourTokens />
</Demo>

The apps do not use the hex codes above directly. They use named colours built on the brand's
blue, tuned so text stays readable in the light theme and the dark one.

::: details For developers

The profile is `profil/tokens.json`; `pnpm tokens` writes it to `profil/tokens.css` as
`--profil-*` custom properties, for a site or a document that wants the brand's exact hexes.

The kit's colours are the semantic tokens of `src/styles/theme.css` (`--background`,
`--primary`, `--muted-foreground`, …), defined for `:root` / `.light` and for `.dark`, and read by
Tailwind as `bg-background`, `text-muted-foreground`, `border-border` and so on. Every one, with
its value in each theme, is on [Tokens](../foundations/tokens.html).

Never type a colour in place: ESLint's design-system rule fails on a palette class
(`text-gray-500`), an arbitrary colour (`bg-[#005cb9]`) or a colour literal in code.

<<< ./demos/ColourRule.vue

<<< ./demos/ColourTokens.vue

:::
