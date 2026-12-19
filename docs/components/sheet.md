---
title: Sheet
description: A panel that slides in from an edge of the screen over the page, for filters, a menu or a record's detail; from the bottom on a phone.
---

<script setup>
import SheetFilters from "./demos/SheetFilters.vue";
import SheetPhone from "./demos/SheetPhone.vue";
import SheetSides from "./demos/SheetSides.vue";
</script>

<Demo center>
  <SheetFilters />
</Demo>

A panel that slides over the page from one side. The page behind it waits, set back rather than
put out: from the side lightly, so the list it came from stays legible beside it; from the bottom
on a phone a little more. Escape, the ✕ or a press outside closes it, and the focus goes back to
the button that opened it.

**When to use**

- Filters or settings for the list behind it, which the reader changes and closes.
- The menu on a phone (this site's, from the top bar).
- A record's detail beside its list, without leaving the list.

<div class="tips">

::: tip Do
- A title that says what the panel is for, and one line under it when it helps.
- Its main action at the bottom, the one blue button.
:::

::: danger Don't
- A question the reader must answer before going on: that is an
  [Alert dialog](./alert-dialog.html).
- A sheet opened from a sheet.
:::

</div>

## Sides

<Demo center>
  <SheetSides />
</Demo>

From the right by default. From the left for a menu; from the top or the bottom it spans the width.

## On a phone

<Demo center>
  <SheetPhone />
</Demo>

From the bottom, it is a phone's sheet: rounded at the top, with a handle to drag it down and
away. It is at most nine tenths of the screen high; its middle scrolls while its title and its
button stay. A drag down past a third of its height, or a quick flick, closes it; a shorter drag
puts it back.

On a phone, a panel that would come from the side on a desktop comes from the bottom: the same
content, closer to the thumb.

<div class="tips">

::: tip Do
- The main action in the footer, where the thumb is.
- On a desktop, the same panel from the right.
:::

::: danger Don't
- Let it be dragged away while it holds unsaved changes: ask first.
- A bottom sheet on a desktop.
:::

</div>

::: details For developers

```ts
import {
  Sheet, SheetClose, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@memento/ui/sheet";
```

| Part | Prop | Type | What it does |
| --- | --- | --- | --- |
| `Sheet` | `v-model:open` | `boolean` | The state; without it the sheet keeps its own. |
| | `default-open` / `modal` | `boolean` | Start open; `modal` (default `true`) locks the page's scroll. |
| `SheetTrigger` / `SheetClose` | `as` / `as-child` | | A `<button>` by default; `as-child` lends it to a `Button`. |
| `SheetContent` | `side` | `top` · `right` · `bottom` · `left` | Default `right`. Left and right are ¾ of the width, at most 24 rem. `bottom` is the phone sheet (below). |
| | `hide-close` | `boolean` | Leaves out the corner ✕ when the content has its own. |
| | `dismissable` | `boolean` | Default `true`. When `false` only the app closes it: no Escape, no press outside, no ✕, and a drag only gives. |
| | `close-label` | `string` | The ✕'s name. By default the app's OpenVue locale (`aria.close`), else «Close». |
| | `class` | | The panel. |
| `SheetHeader` / `SheetFooter` | `class` | | Padded blocks; the footer sits at the bottom. |
| `SheetBody` | `class` | | The middle, padded to line up with them; it scrolls while they stay. |
| `SheetTitle` / `SheetDescription` | `as`, `class` | | Name and describe the panel (`aria-labelledby`, `aria-describedby`). |

**Motion and backdrop.** The panel slides on `ease-drawer`, 400 ms in and 300 ms out (that curve
does most of its travel in its first fifth, so shorter times landed it in four frames and then
crept); the backdrop fades on the same curve and times, `--scrim` (40%) from the bottom and the top,
`--scrim-beside` (20%) from the side. Under reduced motion both fade in place over 200 ms. The ✕
is the ghost icon button (32 px, drawn 44 px on a touch screen) with a 44 px hit area under a mouse too;
`SheetTitle` is the dialog title's size (`text-lg`).

`SheetContent` emits `openAutoFocus`, `closeAutoFocus`, `escapeKeyDown`, `pointerDownOutside` and
`interactOutside`, each cancelable. A sheet is a dialog drawn on an edge: it shares the dialog's
parts and its `--z-modal` band, and marks the Escape that closes it handled, as the dialog does. Always give it a `SheetTitle` (`sr-only` if it must not show).

**The phone sheet** (`side="bottom"`): `rounded-t-xl`, a decorative grab handle
(`aria-hidden`), `max-h-[92dvh]`, the safe-area inset at the bottom. Put the content in
`SheetHeader`, `SheetBody` and `SheetFooter`, direct children of `SheetContent`: the body
scrolls. A press on the handle or the header that travels 4 px becomes a drag (less stays a
tap; the header's buttons and links keep their press). Let go past 30% of the height, or after
a flick faster than 0.5 px/ms, and it closes through `update:open`; otherwise it springs back,
without the spring under reduced motion. Upwards it gives at most 16 px. If the app keeps it
open (it refuses `update:open` to ask about unsaved changes), it springs back.

**Bottom on a phone, right on a desktop** is what [Responsive dialog](./responsive-dialog.html)
does, with a header, a scrolling body and a footer already laid out. By hand, switch `side` on a
media query at the shell's breakpoint:

```vue
<script setup lang="ts">
import { useMediaQuery } from "@vueuse/core";

const desktop = useMediaQuery("(min-width: 768px)");
</script>

<template>
  <SheetContent :side="desktop ? 'right' : 'bottom'">
    <SheetHeader>…</SheetHeader>
    <SheetBody>…</SheetBody>
    <SheetFooter>…</SheetFooter>
  </SheetContent>
</template>
```

<<< ./demos/SheetFilters.vue

<<< ./demos/SheetSides.vue

<<< ./demos/SheetPhone.vue

:::
