---
title: Floating action
description: A list's «add» on a phone, floating above the tab bar at the thumb, with its word.
---

<script setup>
import FloatingActionPhone from "./demos/FloatingActionPhone.vue";
</script>

<Demo>
  <FloatingActionPhone />
</Demo>

On a phone, the one thing a list is for adding sits above the tab bar, where the thumb is, and
says what it adds. Scrolling down folds it to its plus so it hides less of the list; scrolling
back up opens it again. It steps aside while the keyboard is up. On a larger screen it is not
there: the page header holds the action.

**When to use**

- A list page's «add one», on a phone: «New ticket», «New project».

<div class="tips">

::: tip Do
- One per page, with the words of the thing it adds.
- Keep the same action in the page header for larger screens.
:::

::: danger Don't
- On a record or a form: their actions go in their footer.
- For an action that leads elsewhere («Open the shop»): it is for adding.
:::

</div>

::: details For developers

```ts
import { FloatingAction } from "@memento/ui/floating-action";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `label` | `string` | The word, shown when open and its accessible name, folded or not. |
| `breakpoint` | `number \| false` | The width (px) from which it is not drawn, 768 (`md`, the tab bar's) by default; the app shell's own when it keeps its phone chrome wider; `false` at every width. |
| `tab-bar` | `boolean` | Clears a `TabBar` (56 px and the home indicator), `true` by default. |
| `teleport` | `boolean` | Drawn in `<body>`, fixed (default); `false` keeps it in place, for a frame that positions it. |
| `loading`, `disabled` | `boolean` | As a `Button`'s. |

Slot `icon`: the mark, a plus by default (decorative). Event `click`.

Place it **last in the page's scrolling content**: it keeps its height there (a spacer), so the
last row scrolls clear of it. It folds on a scroll of the window or of any box the page scrolls
in (heard on the document), and hides while a text field has the focus. It sits on the
`--z-tabbar` layer, under sheets and dialogs. It folds and opens after a run of 24 px one way, not
on each scroll event, so a momentum scroll's last steps or iOS's bounce at the end of a list do not
flip it; the word eases in and out on its own width (a grid column between `0fr` and `1fr`), never
a set one. `foldOnScroll(top, start, folded)`, `scrollRun(run, top, max)` (one box's run: where it
is, where its direction began) and `opensKeyboard(element)` are exported for an app that draws its
own.

<<< ./demos/FloatingActionPhone.vue

:::
