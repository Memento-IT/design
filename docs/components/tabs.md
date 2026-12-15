---
title: Tabs
description: Several views of one thing, one at a time, under a row of tabs.
---

<script setup>
import TabsServer from "./demos/TabsServer.vue";
import TabsFilter from "./demos/TabsFilter.vue";
</script>

<Demo>
  <TabsServer />
</Demo>

A row of labels in a grey band; the one that is open is raised. Pressing another shows its view in
the same place. The arrow keys move between the tabs.

**When to use**

- One thing seen from several sides that the reader does not need at once: a server's overview,
  backups and access.
- A short list of filters on one list: open, closed, all.

<div class="tips">

::: tip Do
- Two to five tabs, each a word or two.
- Open the tab most readers want first.
:::

::: danger Don't
- Tabs for steps the reader must take in order.
- Hide something the reader must see behind a tab.
:::

</div>

## As a filter

<Demo>
  <TabsFilter />
</Demo>

The tabs pick which rows of a list show; the list stays under them.

::: details For developers

```ts
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@memento/ui/tabs";
```

| Part | Prop | Type | What it does |
| --- | --- | --- | --- |
| `Tabs` | `v-model` | `string \| number` | The open tab's value. |
| | `default-value` | `string \| number` | Where it starts when not bound. |
| | `lazy` | `boolean` | `true` (the default): only the open tab's content is mounted. `false`: every panel is mounted and the closed ones hidden, so a panel holding what someone typed keeps it while they look at another tab. |
| `TabsList` | `aria-label` | `string` | Names the row of tabs; goes on the `role="tablist"`. |
| `TabsTrigger` | `value` | `string \| number` | Its tab's value. Required. |
| | `disabled` | `boolean` | Cannot be picked. |
| `TabsContent` | `value` | `string \| number` | The tab it belongs to. Required. |

Every part takes `class`. `Tabs` emits `update:modelValue`. OpenVue's Tabs, unstyled: a tab is
picked on press and as the arrow keys reach it, and only the open tab's content is mounted unless
`lazy` is `false`. Tabs
used as a filter need no `TabsContent`: a trigger with no panel does not point `aria-controls` at
one.

<<< ./demos/TabsServer.vue

<<< ./demos/TabsFilter.vue

:::
