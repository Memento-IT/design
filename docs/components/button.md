---
title: Button
description: What the reader presses to do something. One blue button per page, quiet buttons for the rest.
---

<script setup>
import ButtonVariants from "./demos/ButtonVariants.vue";
import ButtonDestructive from "./demos/ButtonDestructive.vue";
import ButtonSizes from "./demos/ButtonSizes.vue";
import ButtonFocus from "./demos/ButtonFocus.vue";
</script>

<Demo center>
  <ButtonVariants />
</Demo>

The filled blue button is the page's main action. The outlined, grey and plain ones are the
others, from the most to the least visible. The link button is text that acts.

**When to use**

- An action the reader takes here: save, send, export, start a backup.
- Not to go somewhere: that is a link.

<div class="tips">

::: tip Do
- One blue button per page or dialog: the action the page is for.
- Name the action with a verb: «Save changes», «Restart the server».
:::

::: danger Don't
- Two blue buttons side by side. Make the second one outlined.
- «OK» or «Yes»: the reader should know what happens without reading the question again.
:::

</div>

## Destructive

<Demo center>
  <ButtonDestructive />
</Demo>

Red, for an action that deletes or cannot be undone. The solid red belongs in the confirm step
([Alert dialog](./alert-dialog.html)); on the page itself, the outlined red.

## Sizes and states

<Demo center>
  <ButtonSizes />
</Demo>

The default is compact (32 px tall), as the rest of the kit. The small one goes in a list's row
and in tight toolbars; an icon alone needs a name for screen readers. While the action is under
way, a spinner takes the label's place, the button keeps its size, its focus and its name for a
screen reader, and it cannot be pressed again. On a touch screen every button is drawn 44 px tall, whatever its size, as the
fields are: a search and its «Filtres» button are one height. Only the extra-small one keeps its
drawing there, and is still easy to hit.

## The focus ring

<Demo center>
  <ButtonFocus />
</Demo>

Press Tab to move through the buttons: the one the keyboard is on wears a blue ring, a little
apart from its edge, so it shows as well on the filled blue and red buttons as on the quiet ones,
in the light theme and the dark, and under another company's colours. Every control in the kit
wears the same ring; a text field shows it as a blue edge.

::: details For developers

```ts
import { Button, buttonVariants } from "@memento/ui/button";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `variant` | `default` · `outline` · `secondary` · `ghost` · `destructive` · `destructive-outline` · `link` | The look. `default` is the filled blue. |
| `size` | `xs` · `sm` · `default` · `lg` · `icon` · `icon-sm` · `icon-lg` | 24, 28, 32, 40 px tall; `icon` is a 32 px square, `icon-sm` 28, `icon-lg` 40. 44 px tall (a 44 px square) on a coarse pointer, all but `xs`. `lg` is for a page with one action (a sign-in), never in a row or a toolbar. |
| `loading` | `boolean` | A spinner over the label, `aria-busy` and `aria-disabled`; a press does nothing until it is `false` (the click is swallowed, so neither `@click`, a link nor a form's submit runs). The label is kept, hidden by its colour and opacity, so the size holds and the button keeps its accessible name (the spinner is `aria-hidden`). Not native `disabled`: the focus stays on the button. |
| `disabled` | `boolean` | Greyed, not pressable. |
| `as` | `string \| Component` | The element to draw (`a` for a link that looks like a button). |
| `as-child` | `boolean` | Lends the look to the one child (a `RouterLink`). |
| `class` | | Merged last, so it wins a conflict. |

The default slot is the label; an icon in it is sized 16 px unless it has its own `size-*`.
`buttonVariants({ variant, size })` gives the classes for an element that is not a `Button`; pass them through `cn()` so the variant's border wins over the base's `border-transparent` (or prefer `as-child`). An
icon-only button takes an `aria-label`. On a coarse pointer every size but `xs` is drawn 44 px
tall (`pointer-coarse:h-11`, `pointer-coarse:size-11`), the fields' height there; `xs` and a
`link` keep their drawing and grow only the hit area (`touchTarget`). A `link` is as tall as its
text at every size.

The focus ring is the `focus-ring` utility (`theme.css`): a 2 px outline in `--ring`, 2 px off
the edge, on `:focus-visible`; `focus-ring-inset` draws it inside the edge, for a row or a cell
whose container clips. `--ring` is 3:1 against the page, the card, the popover and the frame in
both themes, at every brand hue in the dark one (`test/theme.spec.ts`), so the ring meets WCAG 2.2's
focus appearance. An element of the app's own takes the same class.

<<< ./demos/ButtonVariants.vue

<<< ./demos/ButtonDestructive.vue

<<< ./demos/ButtonSizes.vue

<<< ./demos/ButtonFocus.vue

:::
