---
title: Tooltip
description: A short label that appears when the pointer rests on a control, or the keyboard reaches it.
---

<script setup>
import TooltipIcons from "./demos/TooltipIcons.vue";
import TooltipSides from "./demos/TooltipSides.vue";
</script>

<Demo center>
  <TooltipIcons />
</Demo>

Rest the pointer on a button, or reach it with Tab: a dark label names it, with its keyboard
shortcut when it has one. It goes when the pointer leaves, on Escape, or on a press.

**When to use**

- To name a button that is only an icon.
- To show a control's keyboard shortcut.

<div class="tips">

::: tip Do
- A few words: the action's name, the same as the button's name for screen readers.
:::

::: danger Don't
- Put anything the reader needs in a tooltip: touch screens never show it.
- Links or buttons inside it: use a [Popover](./popover.html).
:::

</div>

## Sides

<Demo center>
  <TooltipSides />
</Demo>

Above the control by default; on another side when told, and on the opposite one when there is no
room.

::: details For developers

```ts
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@memento/ui/tooltip";
```

| Part | Prop | Type | What it does |
| --- | --- | --- | --- |
| `TooltipProvider` | `delay-duration` | `number` | ms the pointer rests before one opens. Default 0. |
| | `skip-delay-duration` | `number` | ms after one closes in which the next opens at once. Default 300. |
| | `disabled` | `boolean` | No tooltip inside opens. |
| `Tooltip` | `v-model:open` | `boolean` | Open or closed. |
| | `default-open` | `boolean` | Where it starts when not bound. |
| | `delay-duration` | `number` | Overrides the provider's. |
| | `disabled` | `boolean` | Never opens. |
| `TooltipTrigger` | `as-child` | `boolean` | Lends the trigger's behaviour to the one child (a `Button`). |
| | `as` | `string \| Component` | The element to draw; default `button`. |
| `TooltipContent` | `side` | `top` · `right` · `bottom` · `left` | Default `top`; flips when there is no room. |
| | `align` | `start` · `center` · `end` | Default `center`. |
| | `side-offset` · `align-offset` · `collision-padding` | `number` | px, as in `useFloating`. |

Wrap the app in one `TooltipProvider` (this site does); a tooltip outside any provider makes its
own, with a 700 ms delay. One tooltip is open at a time. A mouse or pen opens it, a touch never
does; keyboard focus opens it at once. It is hoverable (WCAG 1.4.13): the pointer may cross onto
it. While open, the trigger's `aria-describedby` points at it, so it adds to the trigger's name;
an icon-only trigger still needs its own `aria-label`. Placed by `useFloating`, on the kit's
`--z-tooltip`. Runs in the browser only (not during a server render).

<<< ./demos/TooltipIcons.vue

<<< ./demos/TooltipSides.vue

:::
