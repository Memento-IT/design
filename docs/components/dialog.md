---
title: Dialog
description: A panel in front of the page for a short task (a small form, a detail) that the reader finishes or closes.
---

<script setup>
import DialogForm from "./demos/DialogForm.vue";
import DialogScroll from "./demos/DialogScroll.vue";
</script>

<Demo center>
  <DialogForm />
</Demo>

The page behind is dimmed and waits. The dialog closes with its buttons, its corner cross, the Escape
key or a press beside it, and the focus goes back to what opened it.

**When to use**

- A short task that belongs to the page: rename, add a note, pick a date.
- Something to read without leaving the page.

<div class="tips">

::: tip Do
- A title that says the task, and one blue button that does it.
- Keep it short. A long form is a page, or a [Sheet](./sheet.html).
:::

::: danger Don't
- A dialog opened from a dialog.
- A dialog to confirm a destructive action. That is an [Alert dialog](./alert-dialog.html).
:::

</div>

## Long content

<Demo center>
  <DialogScroll />
</Demo>

When the content is longer than the screen, the panel keeps a fixed height and its body scrolls,
with the title in view.

::: details For developers

```ts
import {
    Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader,
    DialogOverlay, DialogScrollContent, DialogTitle, DialogTrigger
} from "@memento/ui/dialog";
```

| Part | Props | What it is |
| --- | --- | --- |
| `Dialog` | `v-model:open`, `default-open`, `modal` (default `true`) | The state; renders nothing itself. |
| `DialogTrigger` | `as`, `as-child` | What opens it (`aria-haspopup`, `aria-expanded`). |
| `DialogContent` | `class`, `show-close-button` (default `true`), `dismissable` (default `true`), `close-label` | The centred panel, 32 rem wide from `sm`. Not `dismissable`, only the app closes it: no Escape, no press outside, no ✕. The ✕'s name is `close-label`, by default the app's OpenVue locale (`aria.close`), else «Close». |
| `DialogScrollContent` | `class`, `close-label` | A panel the whole backdrop scrolls with, for very long content. |
| `DialogHeader` / `DialogFooter` | `class`; the footer's `show-close-button` adds a «Close» button | Title and text; the buttons, stacked on a phone. |
| `DialogTitle` / `DialogDescription` | `as`, `class` | Name and describe the panel. A dialog needs a title, even `sr-only`. |
| `DialogClose` | `as`, `as-child` | Closes it. |
| `DialogOverlay` | `class` | The backdrop alone, for a custom surface. |

The corner ✕ is the ghost icon button (36 px, drawn 44 px on a touch screen) with a 44 px hit area
under a mouse too. The panel grows in over 200 ms and the backdrop (`--scrim`, 40% black) fades with it; under
reduced motion both fade in place.

`DialogContent` and `DialogScrollContent` emit `openAutoFocus`, `escapeKeyDown`,
`pointerDownOutside` and `interactOutside`; each is cancelable (`event.preventDefault()` keeps it
open or the focus where it is). Built on OpenVue's Dialog: focus trapped inside, back to the
trigger on close, the page's scroll locked, Escape closing only the topmost dialog. An Escape that
closes it is marked handled (`preventDefault`), so an app's own Escape on the window (one that stops
something) can stand back by checking `defaultPrevented`; one a menu, a list or a calendar inside
used first never reaches it. It stacks on
the kit's `--z-modal`.

<<< ./demos/DialogForm.vue

<<< ./demos/DialogScroll.vue

:::
