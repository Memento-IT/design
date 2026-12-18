---
title: Theme
description: The kit's look is three variables. Another company changes its hue and saturation, never its lightness.
---

<script setup>
import ThemeBrand from "./demos/ThemeBrand.vue";
</script>

<Demo>
  <ThemeBrand />
</Demo>

Move the hue: the blue becomes the other company's colour, in buttons, links, focus rings and the
"at work" mark, and the greys lean slightly towards it. Orange and red stay: they mean the same
thing in every company's app.

## The variables

| Variable | What it sets | Memento IT |
| --- | --- | --- |
| `--brand-hue` | The hue the blues sit on and the neutrals lean to (0–360) | `256` |
| `--brand-chroma` | How saturated the blues are, against the kit's tuned values (1 = as tuned) | `0.76` |
| `--brand-primary` | The exact primary of the light theme | `oklch(0.485 0.164 256)` |
| `--neutral-hue` | Optional: the hue the greys lean to, when it should not be the brand's (a warm brand whose greys would read as a faded orange) | the brand's |

Memento IT's are the defaults, from `profil/tokens.json` (`brand`). A test keeps
`theme.css`, `tokens.json` and `profil/tokens.css` in step.

## Another company's theme

A company's design repo sets its own three after the kit's stylesheet:

```css
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@memento/ui/theme.css';
@import './brand.css'; /* :root { --brand-hue: 190; --brand-chroma: 0.6; --brand-primary: oklch(0.485 0.13 190); } */
```

Nothing else changes: the components read the tokens, the tokens read the brand.

## Why the lightness stays

Every lightness in `theme.css` is tuned so text and controls pass WCAG AA contrast, in the light
theme and in the dark one. Hue and chroma barely move contrast; lightness is what decides it. So
a theme changes the hue and the chroma, and `--brand-primary` keeps the light theme's lightness
(`0.485`). A brand colour that is lighter than that in its own guide is still drawn at `0.485` in
the apps, where it carries white text.

::: details For developers

The tokens are defined on `:root` / `.light` and on `.dark`, and are worked out where they are
defined. A variable set on `:root` reaches all of them. To theme one part of a page only (as the
demo above does), set the three variables on an element that also carries `light` or `dark`, so
the tokens are defined again there.

<<< ./demos/ThemeBrand.vue

:::
