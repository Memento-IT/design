---
title: Sonner (toasts)
description: A short message in the corner that says what just happened. A success goes by itself; an error stays until it is closed.
---

<script setup>
import SonnerKinds from "./demos/SonnerKinds.vue";
import SonnerAction from "./demos/SonnerAction.vue";
</script>

<Demo center>
  <SonnerKinds />
</Demo>

Press a button: the message slides in at the bottom of the screen. A success or an information
leaves by itself after five seconds; a warning or an error stays until it is closed. Press
«Failed» twice: the same message does not pile up, it stays one toast and is read again.

**The rules, the same in every app**

- **An error stays** until the reader closes it. One that left by itself would be missed by a
  reader looking elsewhere, and then nothing on screen would say the action failed.
- **A success leaves after five seconds**, ten when it offers Undo. The time stops while the
  pointer is on the stack or the keyboard is in it.
- **A success only when the result is not on the page.** A row that changed, a «Saved» beside the
  button, already says it.
- **The same message again** brings the toast on screen back, instead of a second copy.
- **Four at most.** A fifth closes the oldest one that would have left by itself.
- **A toast never takes the cursor.** A screen reader reads it as it comes; an error at once.

**When to use**

- To say an action worked, when the page itself does not show the result.
- To say that something done in the background has finished or failed.
- Not for a form that was refused: list the errors at its top ([Error summary](./error-summary.html)).
- Not for something the reader must act on before going on: ask ([Alert dialog](./alert-dialog.html)).

<div class="tips">

::: tip Do
- A few words: what happened, to what. «Changes saved».
- Offer «Undo» instead of asking first, when the action can be undone.
:::

::: danger Don't
- A toast for a save on a page that already shows it saved.
- A toast for every row of a bulk action: one toast for all of them.
:::

</div>

## With Undo, and for work under way

<Demo center>
  <SonnerAction />
</Demo>

A success can offer «Undo». It stays ten seconds, and a grey bar along its bottom edge counts the
time down; the bar stops while the pointer is on it or the keyboard is in it. Pressing Undo takes
the action back and closes the toast. Each Undo is its own toast: two archived tickets, two Undos.

For work that takes a moment, a toast shows a spinner, then turns into the result.

On a screen the reader keeps watching, where the row left in front of them, the Undo goes above
the list instead: [Undo notice](./undo-notice.html).

::: details For developers

```ts
import { announce, notify, Toaster } from "@memento/ui/sonner";
```

Mount one `<Toaster />` in the app's root (this site mounts it in its layout), then call `notify`
anywhere:

```ts
notify.success("Ticket #4821 archived", { undo: () => restore(4821) });
notify.info("Backup started", { description: "srv-file-02 copies to the offsite store tonight." });
notify.warning("Licence renews in 3 days");
notify.error("Could not reach srv-mail-01", { action: { label: "Try again", onClick: retry } });
const id = notify.error("The sync failed", { id: "notice" }); // one slot: replaced in place
notify.dismiss(id); // or notify.dismiss() for all
```

| Call | Stays | Read out |
| --- | --- | --- |
| `notify.success(message, options?)` | 5 s (`NOTIFY_DURATION`); 10 s with `undo` (`NOTIFY_UNDO_DURATION`) | politely |
| `notify.info(message, options?)` | as a success | politely |
| `notify.warning(message, options?)` | until closed | politely |
| `notify.error(message, options?)` | until closed | assertively |
| `notify.dismiss(id?)` | closes the toast with this id, or all of them | |

Each call returns the toast's id.

| Option | Type | What it does |
| --- | --- | --- |
| `description` | `string` | A second line. |
| `id` | `string` · `number` | Where the toast is kept: raised again under the same id, it replaces the one on screen. By default its kind and its message, so the same message refreshes itself (read again, its time restarted). |
| `action` | `{ label, onClick }` | One button («Try again»); pressing it closes the toast. |
| `undo` | `() => unknown` | `success` and `info` only: an Undo button and the countdown bar; pressing it calls this and closes the toast. Never merged with another toast. Takes the place of `action`. |
| `undoLabel` | `string` | The Undo button's word. By default the Toaster's `undoLabel`, else the app's locale (`memento.undo`), else «Undo». |
| `testId` | `string` | The toast's `data-testid`. |

Past four (`NOTIFY_LIMIT`), the oldest toast that leaves by itself is closed; an error or a
warning only when the stack holds nothing else. Every toast has its ✕.

**The Toaster** takes vue-sonner's `ToasterProps`, with the kit's defaults:

| Prop | Type | What it does |
| --- | --- | --- |
| `position` | `top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right` | Where the stack sits. Default `bottom-right`. |
| `theme` | `light` · `dark` · `system` | Default: follows `.dark` on `<html>` (the kit's `useTheme`). |
| `duration` | `number` | ms before a toast with no duration of its own leaves. Default 5000. |
| `visibleToasts` | `number` | How many show at once. Default 4. |
| `undoLabel` | `string` | The Undo button's word. Default: the app's locale (`memento.undo`), else «Undo». |
| `closeLabel` | `string` | The ✕'s name. Default: the app's locale (`aria.close`), else «Close». |
| `expand` | `boolean` | Shows the stack open instead of on hover. |
| `richColors` | `boolean` | Leave off: tinted toasts break the colour rule. |

**What the Toaster adds to vue-sonner:**

- It reads every toast out from two live regions it keeps in the page (a polite one, and an
  assertive one for errors), and turns vue-sonner's own region off, so nothing is read twice. A
  toast raised again is read again. `announce(text, "polite" | "assertive")` says something else
  through the same regions; an app that had its own regions for its toasts drops them.
- vue-sonner stops a toast's clock while the pointer is over the stack, not while the focus is in
  it. The Toaster stops it for the focus too (it opens the stack): a keyboard reader reaches the
  stack with Alt+T, then Tab, and the Undo does not leave under them.
- The toasts on the popover surface with the kit's font, border and radius, on the toast layer of
  the stacking scale; a lucide icon per kind (an error's red, a warning's orange, info and loading
  blue, a success's grey, like everything that is fine); a ghost ✕ and an action button at least
  24 px tall (44 px to a finger), both with the kit's focus ring.
- The Toaster is `data-keep-motion`: the countdown bar runs under reduced motion too (it is the
  time left), while vue-sonner's own rule stills the toasts themselves.

`toast` (vue-sonner's) is still exported, for `toast.promise` and `toast.custom`; a `toast()` call
skips `notify`'s rules. An app that kept one notice slot (Atlas' `showNotice`) passes it as
`id`: `notify.success(text, { id: "notice", undo })`.

<<< ./demos/SonnerKinds.vue

<<< ./demos/SonnerAction.vue

:::
