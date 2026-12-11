---
title: Sheet
description: A panel that slides in from an edge of the screen over the page, for filters, a menu or a record's detail.
---

<script setup>
import SheetFilters from "./demos/SheetFilters.vue";
import SheetSides from "./demos/SheetSides.vue";
</script>

<Demo center>
  <SheetFilters />
</Demo>

A panel that slides over the page from one side. The page behind it is dimmed and waits; Escape,
the ✕ or a press outside closes it, and the focus goes back to the button that opened it.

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
| `SheetContent` | `side` | `top` · `right` · `bottom` · `left` | Default `right`. Left and right are ¾ of the width, at most 24 rem. |
| | `hide-close` | `boolean` | Leaves out the corner ✕ when the content has its own. |
| | `class` | | The panel. |
| `SheetHeader` / `SheetFooter` | `class` | | Padded blocks; the footer sits at the bottom. |
| `SheetTitle` / `SheetDescription` | `as`, `class` | | Name and describe the panel (`aria-labelledby`, `aria-describedby`). |

`SheetContent` emits `openAutoFocus`, `closeAutoFocus`, `escapeKeyDown`, `pointerDownOutside` and
`interactOutside`, each cancelable. A sheet is a dialog drawn on an edge: it shares the dialog's
parts and its `--z-modal` band. Always give it a `SheetTitle` (`sr-only` if it must not show).

<<< ./demos/SheetFilters.vue

<<< ./demos/SheetSides.vue

:::
