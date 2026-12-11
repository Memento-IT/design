---
title: Kbd
description: A key on the keyboard, drawn as a small grey key, for shortcuts in text, menus and tooltips.
---

<script setup>
import KbdShortcuts from "./demos/KbdShortcuts.vue";
import KbdTooltip from "./demos/KbdTooltip.vue";
</script>

<Demo>
  <KbdShortcuts />
</Demo>

A key the reader presses, in the line of text that mentions it. Several keys pressed together sit
in a group.

**When to use**

- A shortcut named in help text, a menu row or a tooltip.
- The key itself, never a word for the action.

<div class="tips">

::: tip Do
- The key as it is printed: «⌘», «Ctrl», «Enter», «↑».
- Show «⌘» on a Mac and «Ctrl» elsewhere.
:::

::: danger Don't
- A shortcut the page does not answer: the key is only drawn here, the app binds it.
- Keys for something a reader must use: give it a button too.
:::

</div>

## In a tooltip

<Demo center>
  <KbdTooltip />
</Demo>

Inside a tooltip the key takes the tooltip's colours.

::: details For developers

```ts
import { Kbd, KbdGroup } from "@memento/ui/kbd";
```

| Part | Props | What it is |
| --- | --- | --- |
| `Kbd` | `class` | One key: a `<kbd>`, 20 px tall, in the sans face. An icon in it is 12 px. |
| `KbdGroup` | `class` | Keys pressed together or in turn: a `<kbd>` that lines them up with a small gap. |

Both take their content in the default slot. Inside a `TooltipContent` (`data-slot="tooltip-content"`)
`Kbd` switches to the tooltip's inverted colours by itself. A row of keys read by a screen reader
can be hidden with `aria-hidden` when the label beside it already says the shortcut.

<<< ./demos/KbdShortcuts.vue

<<< ./demos/KbdTooltip.vue

:::
