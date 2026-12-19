---
title: Responsive dialog
description: One panel for a short task that is a sheet from the bottom on a phone and a dialog in the middle on a larger screen, written once.
---

<script setup>
import ResponsiveDialogNote from "./demos/ResponsiveDialogNote.vue";
import ResponsiveDialogSide from "./demos/ResponsiveDialogSide.vue";
import ResponsiveDialogSizes from "./demos/ResponsiveDialogSizes.vue";
import ResponsiveDialogStack from "./demos/ResponsiveDialogStack.vue";
</script>

<Demo center>
  <ResponsiveDialogNote />
</Demo>

A short task in front of the page, drawn for the screen it is on: on a phone it rises from the
bottom, close to the thumb, and is dragged down to go away; on a larger screen it is a
[Dialog](./dialog.html) in the middle. The content, the title and the buttons are the same on
both. Narrow the window to see it change.

Write something in the note, then close it any way you like: it asks before it lets the words go.

**When to use**

- A short task from a page that phones use too: add a note, rename, pick a person.
- A record's detail beside its list on a desktop, and over it on a phone (below).
- Not on a desktop-only page: a [Dialog](./dialog.html) is enough. Not for a question to answer
  before going on: that is an [Alert dialog](./alert-dialog.html).

<div class="tips">

::: tip Do
- A title that says the task, and the main action last in the footer, the one blue button.
- Ask before closing when it holds unsaved changes.
:::

::: danger Don't
- A dialog opened from it. Push a panel instead (below).
- A long form: that is a page.
:::

</div>

## A panel over the content

<Demo center>
  <ResponsiveDialogStack />
</Demo>

Choosing from a long list (a company, a person) slides a panel in over the form, with a back
arrow in the header, instead of opening a second dialog on top. Back returns to the form as it
was left. On a phone the back button does the same before it closes anything.

## Beside the list on a desktop

<Demo center>
  <ResponsiveDialogSide />
</Demo>

For a record read against the list it came from, the desktop's panel comes from the side and
leaves the list in view; on a phone it is the same sheet from the bottom.

## Sizes

<Demo center>
  <ResponsiveDialogSizes />
</Demo>

On a larger screen the panel takes one of four widths, by the kind of task; on a phone it is
always the screen's width.

- **Small**: a short form, filters, a confirmation, a picker.
- **Medium**, the usual: a working panel, a ticket or a user.
- **Large**: a form in columns, a long list to edit.
- **Extra large**: a document read beside its form.

Creating and editing the same thing use the same size: the panel does not change under the reader.

## One that must be answered

When the reader must choose before going on (a step that cannot be left half done), the panel
has no ✕, and Escape, a press beside it and a drag down do nothing; on a phone the back button
does not go back under it. Its own buttons close it.

::: details For developers

```ts
import { handleBackButton, ResponsiveDialog, useResponsiveDialog } from "@memento/ui/responsive-dialog";
```

Built on the kit's own [Sheet](./sheet.html) and [Dialog](./dialog.html): one `Dialog` root
holding a `SheetContent` or a `DialogContent`, so the motion, the backdrop, the focus, the drag
to dismiss and the stacking are theirs.

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model:open` | `boolean` | Whether it is open. |
| `title` | `string` | Required. The heading, and the panel's name (`aria-labelledby`). |
| `description` | `string` | One line under the title (`aria-describedby`). |
| `desktop` | `"dialog"` · `"sheet"` | From the breakpoint up: a centred dialog (default) or a sheet from the side. |
| `side` | `"right"` · `"left"` | The desktop sheet's side. Default `right`. |
| `breakpoint` | `number` | The width in px from which it is the desktop's surface: `(min-width: …)`. Default `768` (`md`); give the app shell's if it switches elsewhere. |
| `size` | `"sm"` · `"md"` · `"lg"` · `"xl"` | The desktop surface's width, the dialog's and the side sheet's: 26, 32 (default), 42 or 56 rem, never past the window. The phone's sheet is always the screen's width. Set as `data-size` on the panel. |
| `dismissable` | `boolean` | Default `true`. `false`: no ✕; Escape, a press beside it and a drag down do nothing (the phone's grab handle is hidden); `handleBackButton()` takes the press (returns `true`) and keeps it open. The footer's `close` and `v-model:open` still close it. |
| `return-focus` | `() => HTMLElement \| null \| undefined` | Where the focus goes when it closes, instead of what had it when it opened: the opener is gone (a row deleted from the panel) or is not known (a click does not focus a button in Safari). Only when the focus would be lost: from the panel, any dialog or nowhere, not from what the closing action focused itself. Nothing returned: the opener, as without. |
| `before-close` | `() => boolean \| Promise<boolean>` | Asked before the reader closes it, whichever way: the ✕, Escape, a press beside it, a drag down, the phone's back button, the footer's `close`. `false` keeps it open (a drag springs back). A promise keeps it until it settles, one question at a time. Setting `open` to `false` yourself asks nothing. |
| `close-label` | `string` | The ✕'s name. By default the app's OpenVue locale (`aria.close`), else «Close». |
| `back-label` | `string` | The back arrow's name, over a pushed panel. By default `memento.back`, else «Back». |
| `class` | | The panel. |
| `content-class` | | The scrolling body. |

| Slot | Props | What it is |
| --- | --- | --- |
| default | `{ close }` | The body, which scrolls; 4 px of room at its top, so a field first in it keeps its focus ring. |
| `footer` | `{ close }` | The buttons, under a hairline, which stay; the primary last (stacked on a narrow screen, the primary on top). Hidden while a panel is pushed. |
| `header` | `{ close }` | In place of the title and the description. The `title` still names the panel, unseen. |

`close()` closes it the way the reader would: through `before-close`. It resolves to whether it
closed. The panel carries `data-variant="sheet"` (a phone's), `"dialog"` or `"drawer"` (the
desktop sheet from the side), for tests and styles.

**The first focus** goes to a field marked `autofocus` in the body, else to the header's first
button, as in a dialog. Crossing the breakpoint while it is open redraws it as the other surface:
what the body holds in its own state starts again, so keep a form's values in the page.

**The panel stack.** `useResponsiveDialog()` in anything the body holds returns the dialog
around it (or `undefined` outside one: a picker that opens its own dialog when it is not inside
one):

| Member | What it does |
| --- | --- |
| `push({ title, description?, component, props? })` | Slides a panel in from the right over the content, with that title and a back arrow. `props` are bound to `component`, `onX` keys as its event listeners. The focus goes to the panel's first control. |
| `pop()` | Back one panel; the focus returns to what had it. |
| `reset()` | Back to the content. It happens on every opening. |
| `frames` | The pushed panels, the one showing last. |
| `variant` | `"sheet"`, `"dialog"` or `"drawer"`. |
| `close()` | As above. |

The content stays mounted under a pushed panel, so what was typed survives. The same members are
on the component's ref. Pass `component` through `markRaw`.

**The phone's back button.** `handleBackButton()` lets the innermost open responsive dialog take
the press: it steps out of a pushed panel first, else closes through `before-close` (one that is
not `dismissable` stays open, the press taken all the same). It returns `false` when none is open,
so the app goes back in its history instead:

```ts
import { App } from "@capacitor/app";

App.addListener("backButton", ({ canGoBack }) => {
  if (handleBackButton()) return;
  if (canGoBack) router.back();
  else App.exitApp();
});
```

<<< ./demos/ResponsiveDialogNote.vue

<<< ./demos/ResponsiveDialogStack.vue

<<< ./demos/ResponsiveDialogLaptopForm.vue

<<< ./demos/ResponsiveDialogCompanyPicker.vue

<<< ./demos/ResponsiveDialogSide.vue

<<< ./demos/ResponsiveDialogSizes.vue

:::
