---
title: Alert dialog
description: A question in front of the page before an action that cannot be undone. The reader answers it before going on.
---

<script setup>
import AlertDialogConfirm from "./demos/AlertDialogConfirm.vue";
import AlertDialogPublish from "./demos/AlertDialogPublish.vue";
</script>

<Demo center>
  <AlertDialogConfirm />
</Demo>

A dialog that asks. It does not close when the reader presses beside it: only its two buttons
and the Escape key close it. The safe answer has the focus when it opens.

**When to use**

- Before deleting, revoking or anything that cannot be undone.
- Before an action that interrupts other people: restarting a server they use.

<div class="tips">

::: tip Do
- Ask a question in the title, and say what is lost in the sentence under it.
- Name both buttons by what they do: «Delete the user», «Keep the user».
:::

::: danger Don't
- Ask for something that can be undone. Do it, and offer an undo in a toast.
- «OK» and «Cancel».
:::

</div>

## Not destructive

<Demo center>
  <AlertDialogPublish />
</Demo>

When the action is heavy but breaks nothing, the answer is the blue button.

::: details For developers

```ts
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
    AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@memento/ui/alert-dialog";
```

| Part | Props | What it is |
| --- | --- | --- |
| `AlertDialog` | `v-model:open`, `default-open` | The state; renders nothing itself. Always modal. |
| `AlertDialogTrigger` | `as`, `as-child` | What opens it: give it `as-child` and a `Button`. |
| `AlertDialogContent` | `class` | The centred panel, `role="alertdialog"`. Emits `openAutoFocus`, `escapeKeyDown` (cancelable). |
| `AlertDialogHeader` / `AlertDialogFooter` | `class` | Title and text; the buttons, stacked on a phone. |
| `AlertDialogTitle` / `AlertDialogDescription` | `as`, `class` | Name and describe the panel (`aria-labelledby`, `aria-describedby`). |
| `AlertDialogCancel` | `as`, `as-child`, `class` | An outline button that closes it; it takes the focus on open. |
| `AlertDialogAction` | `as`, `as-child`, `class` | A blue button that closes it. Put the work in its `@click`; for a destructive one pass `buttonVariants({ variant: 'destructive' })` as its class (merged with `cn`, so it wins). |

It shares the [Dialog](./dialog.html)'s state and surface: focus kept inside, focus back to the
trigger on close, the page behind locked.

<<< ./demos/AlertDialogConfirm.vue

<<< ./demos/AlertDialogPublish.vue

:::
