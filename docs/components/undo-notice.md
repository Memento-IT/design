---
title: Undo notice
description: «Done. Undo» above a list, in place of «Are you sure?», with a bar that counts down the time to take it back.
---

<script setup>
import UndoNoticeList from "./demos/UndoNoticeList.vue";
</script>

<Demo>
  <UndoNoticeList />
</Demo>

Press **Archive**: the ticket leaves the list at once, and a line above the list says so, with
«Undo». The bar along its bottom edge empties over ten seconds; it stops while the pointer is on
the line or the keyboard is in it. Undo puts the ticket back where it was.

**When to use**

- An action that can be taken back and is done often: archive, remove from a list, mark as read.
  Do it at once and offer Undo, rather than asking first.
- On a screen the reader keeps watching, where the result is in front of them: the line sits
  where their eyes already are, and nothing covers the list.

**A toast or a line in the page**

Both offer the same Undo, with the same ten seconds and the same bar.

- **In the page** (this one), when the action happened in front of the reader: a row left the
  list they are looking at. The offer stays beside what it takes back, on a screen watched for a
  long time (a live screen), where a toast in the corner would be missed or would cover
  something.
- **A toast** ([Sonner](./sonner.html)), when the result is not in sight: the reader acted from a
  menu, a dialog that closed, another page. The toast goes wherever the reader is.

<div class="tips">

::: tip Do
- Say what was done, to what: «Ticket #4821 archived».
- Put the line right above the list the row left.
:::

::: danger Don't
- Undo for what cannot be taken back (a sent email, a wiped laptop): ask first ([Alert dialog](./alert-dialog.html)).
- An undo line and a toast for the same action.
:::

</div>

::: details For developers

```ts
import { UndoNotice } from "@memento/ui/undo-notice";
```

The caller acts at once, opens the notice, and puts things back on `undo`. A second action while
it is open is a new offer: change `message` and the time starts again in full (the earlier action
stays done).

| Prop | Type | What it does |
| --- | --- | --- |
| `open` | `boolean` | `v-model:open`. Shown while true; closed by Undo, the second button or the time running out. |
| `message` | `string` | What was done. Required. A new message while open starts the time again. |
| `undoLabel` | `string` | The button's word. By default the app's locale (`memento.undo`), else «Undo». |
| `dismissLabel` | `string` | A second, quiet button that closes the offer («Keep it»). None without a word. |
| `timeout` | `number` | ms before the offer lapses. Default 10000 (`NOTIFY_UNDO_DURATION`, as a toast with Undo). `0`: no bar, it stays until answered. |
| `live` | `boolean` | A polite live region, so the message is read without moving the focus. Default `true`; off when the app says it itself. |
| `class` | | On the region that holds it. |

| Event | When |
| --- | --- |
| `undo` | Undo was pressed: put things back. |
| `dismiss` | The second button was pressed. |
| `expire` | The time ran out unanswered. |

`focus()` is exposed: it puts the focus on Undo, for a caller whose button left with the action
(the row's Archive), which would otherwise leave the focus on the page's body.

The live region stays in the page while the notice is closed (only its content comes and goes),
which is what screen readers read reliably. The clock stops while the pointer is over the notice
or the focus is in it, and goes on with the time that was left; the bar (`animate-countdown`,
`data-keep-motion`: it moves under reduced motion too, as it is the time left) stops with it.

<<< ./demos/UndoNoticeList.vue

:::
