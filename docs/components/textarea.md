---
title: Textarea
description: A box for text longer than a line, that grows as the reader writes.
---

<script setup>
import TextareaNote from "./demos/TextareaNote.vue";
import TextareaStates from "./demos/TextareaStates.vue";
</script>

<Demo>
  <TextareaNote />
</Demo>

Drawn like the one-line [Input](./input.html), with room for a few lines from the start. It grows
with its text, so the reader never scrolls inside it.

**When to use**

- A description, a note, a reason: text that may take several sentences.
- Not for a name or a number: that is an [Input](./input.html).

<div class="tips">

::: tip Do
- A label above it that asks the question: «What happened?».
- A placeholder that shows an example answer, never the only hint.
:::

::: danger Don't
- A textarea without a label, with only a placeholder.
:::

</div>

## Wrong and disabled

<Demo>
  <TextareaStates />
</Demo>

A wrong value draws the box's edge red, with the reason under it in words. A disabled box greys out.

::: details For developers

```ts
import { Textarea } from "@memento/ui/textarea";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string \| number \| null` | The text; `null` shows as empty. |
| `default-value` | `string \| number` | Where it starts when not bound. |
| `invalid` | `boolean` | Sets `aria-invalid`, which draws the error state. |
| `class` | | Merged last. |

Emits `update:modelValue`. Every other attribute (`id`, `placeholder`, `rows`, `disabled`,
`aria-invalid`, `aria-describedby`) goes on the `<textarea>`. OpenVue's Textarea, unstyled; it grows
with `field-sizing: content` (min 4rem), not a script. `aria-invalid="true"` draws the red edge;
link the message with `aria-describedby`. Its text is 16 px on a phone, so iOS does not zoom in.

<<< ./demos/TextareaNote.vue

<<< ./demos/TextareaStates.vue

:::
