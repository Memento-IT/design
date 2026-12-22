---
title: Segmented control
description: "Two to five options side by side, one always picked: a period, a status filter, a way to sign in."
---

<script setup>
import SegmentedControlPeriod from "./demos/SegmentedControlPeriod.vue";
import SegmentedControlFilter from "./demos/SegmentedControlFilter.vue";
</script>

<Demo>
  <SegmentedControlPeriod />
</Demo>

A grey band with the options in it; the one that is picked is raised, as an open tab is, and its
word is a step heavier than the others'. A press picks another. The arrow keys move along the band
and pick as they go.

**When to use**

- A setting with a few values the reader switches between often: week, month or year.
- A filter on one list, when the list stays in place under it.
- Two to five options, each a word or two.

<div class="tips">

::: tip Do
- Name the band, even when the words around it seem to: "Period", "Show tickets".
- Pick a sensible option before the reader does: one is always picked.
:::

::: danger Don't
- Use it to show different views of one thing: those are [Tabs](./tabs.html).
- More than five options, or long words: a [Select](./select.html) holds them.
:::

</div>

## As a filter, sizes and states

<Demo>
  <SegmentedControlFilter />
</Demo>

Stretched to the width of what it filters, the options share it. Each option can carry an icon or
a count beside its word. A small size sits in toolbars; disabled, it is greyed.

::: details For developers

```ts
import { SegmentedControl, SegmentedLabel, type SegmentedOption } from "@memento/ui/segmented-control";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `options` | `SegmentedOption<T>[]` | `{ value, label, icon?, disabled? }`, `T` a `string` or a `number`. |
| `v-model` | `T \| null` | The picked value (`null` only after `allow-empty` cleared it). |
| `default-value` | `T` | Where an unbound control starts. |
| `allow-empty` | `boolean` | A press on the picked option clears it. Off by default: one is always picked. |
| `fluid` | `boolean` | Stretches to its container, the options sharing the width. Off: inline, as wide as its options. |
| `size` | `sm` · `default` | 32 or 36 px tall; 44 px on a touch screen. |
| `disabled` | `boolean` | Every option greyed, out of the Tab order. |
| `class` | | On the band. |

| Slot | Scope | What it draws |
| --- | --- | --- |
| `option` | `{ option, selected }` | An option's content instead of its icon and label (a count beside it). Put its word in a `<SegmentedLabel :text>`. |

Options are drawn regular and the picked one medium. `SegmentedLabel` holds a word at its picked
width (an unseen copy at that weight, a pseudo-element: no text, and no part of the accessible
name), so on an inline band moving the pick does not push the other options along. The default
label is one; a custom `#option` slot wraps its word in one too, and keeps anything beside it (a
count) at a weight that does not change.

Emits `update:modelValue`. `aria-label` / `aria-labelledby` and other attributes go on the band.

It is a radio group (`role="radiogroup"`, each option `role="radio"` with `aria-checked`), not
OpenVue's group of toggle buttons: one Tab stop (the picked option, else the first that can be
picked), and ←/→ (↑/↓) move *and* pick, skipping disabled options and wrapping round; Home and End
go to the ends; Space or Enter picks the focused option. Built on OpenVue's SelectButton, unstyled;
its look is `TabsList` and `TabsTrigger`'s.

Moving from OpenVue's `SelectButton`: map the data to `{ value, label }` (no `option-label` /
`option-value`), and drop `:allow-empty="false"` (the default) and `size="small"` (`size="sm"`).

<<< ./demos/SegmentedControlPeriod.vue

<<< ./demos/SegmentedControlFilter.vue

:::
