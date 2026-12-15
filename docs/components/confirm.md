---
title: Confirm
description: The alert dialog asked from code, for the question an action asks before it goes on. One line of code, and the answer comes back.
---

<script setup>
import ConfirmDelete from "./demos/ConfirmDelete.vue";
import ConfirmSend from "./demos/ConfirmSend.vue";
</script>

<Demo center>
  <ConfirmDelete />
</Demo>

The same question as an [Alert dialog](./alert-dialog.html), looking and working the same: the
safe answer has the focus, Escape is «no», and the focus goes back to the button pressed. Asked
from the action itself, so no page draws a dialog of its own. A second question waits for the
first to be answered.

**When to use**

- An action that asks before it goes on, from a list's row, a menu or a sheet.
- The same question asked from several places.
- A question with a form in it: an [Alert dialog](./alert-dialog.html) of its own.

<div class="tips">

::: tip Do
- Ask in the title, and say in the sentence under it what is lost.
- Name the answers by what they do: «Delete the user», «Keep the user».
:::

::: danger Don't
- Ask before something that can be undone. Do it, and offer an undo in a toast.
- Red for an answer that breaks nothing.
:::

</div>

## Not destructive

<Demo center>
  <ConfirmSend />
</Demo>

When the action is heavy but breaks nothing, the answer is the blue button.

::: details For developers

```ts
import { ConfirmHost, useConfirm, type ConfirmOptions } from "@memento/ui/confirm";
```

Mount `ConfirmHost` once, near the app's root, with the app's word for the safe answer:

```vue
<!-- App.vue -->
<RouterView />
<ConfirmHost cancel-label="Annuler" />
```

Then ask from anywhere, in a component or not:

```ts
const confirm = useConfirm();
if (await confirm({ title: "Delete Ingrid Berg?", confirmLabel: "Delete the user", destructive: true })) await remove();
```

| Option | Type | What it does |
| --- | --- | --- |
| `title` | `string` | The question; names the dialog. |
| `description` | `string` | The sentence under it; describes the dialog. |
| `confirmLabel` | `string` | The answer that goes on. Required: there is no default word. |
| `cancelLabel` | `string` | The safe answer, when not the host's `cancel-label`. |
| `destructive` | `boolean` | The confirm button is red. |
| `data` | `unknown` | Anything the host's `#details` slot draws. |
| `action` | `() => unknown` | The work, when the dialog should wait for it: while its promise is pending the confirm button is busy and the dialog stays open; resolved, `confirm()` answers `true`. Rejected, the dialog stays open for another try or a cancel; the app shows the error itself. |

```ts
await confirm({ title: "Restart srv-fjord-01?", confirmLabel: "Restart", action: () => servers.restart("srv-fjord-01") });
```

`confirm()` resolves `true` on the confirm button, `false` on the cancel or Escape (no press
outside closes it). A question asked while one is open waits, and opens once the first has
closed and handed the focus back. A question asked with no host mounted waits for one, with a
warning in the console; the last host unmounting answers what waits with `false`. With several
hosts mounted, only the first draws.

| `ConfirmHost` | Type | What it does |
| --- | --- | --- |
| `cancel-label` | `string` | The safe answer's words, for every question. Required. |
| `class` | | The panel, for every question. |
| `#details` | `{ options }` | Between the text and the buttons: a record's recap from `options.data`. |

From OpenVue's `useConfirm().require()`: `header` is `title`, `message` is `description`,
`acceptLabel` / `rejectLabel` are `confirmLabel` / `cancelLabel`, `acceptClass: "p-button-danger"`
is `destructive: true`, and `accept` / `reject` are the awaited answer. No ConfirmationService
or ConfirmDialog is needed.

<<< ./demos/ConfirmDelete.vue

<<< ./demos/ConfirmSend.vue

:::
