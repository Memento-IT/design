---
title: Tab bar
description: A phone's way around the app, at the bottom of the screen, under the thumb.
---

<script setup>
import TabBarPhone from "./demos/TabBarPhone.vue";
</script>

<Demo>
  <TabBarPhone />
</Demo>

Three or four places the reader goes every day, each an icon over its word, and «More», which
opens the whole menu. Only on a phone: on a larger screen the [Sidebar](./sidebar.html) is the
way around. A small orange number says what waits on the reader there.

**When to use**

- The app's main places, on a phone.
- With a «More» tab that opens the full menu, when the app has more than four places.

<div class="tips">

::: tip Do
- Three or four tabs and «More». Short words: one each.
- The orange number for what waits on the reader, and only that.
:::

::: danger Don't
- Actions in the bar («New ticket»): it is for places.
- More than five tabs, or tabs without a word under the icon.
:::

</div>

::: details For developers

```ts
import { TabBar, TabBarItem } from "@memento/ui/tab-bar";
```

| Part | Props | What it does |
| --- | --- | --- |
| `TabBar` | `label`, `class` | A `<nav>` fixed to the bottom on the `--z-tabbar` layer, clear of the home indicator, hidden from `md` up. Its name is `label`, else the locale's `memento.tabBar`, else «Tabs». |
| `TabBarItem` | `as` (default `a`), `as-child`, `active`, `count`, `count-tone`, `count-label`, `class` | One tab, 56 px tall. `active` marks the page on screen (`aria-current="page"`). `count` is the small number at the icon (none for 0); `count-tone` `warning` (orange, waits on the reader) or `default` (blue); `count-label` («3 unread») is read in place of the bare number. `as="button"` for «More». |

Slots of `TabBarItem`: `icon` (hidden from screen readers) and the default, its word. Give a
`RouterLink` with `:as="RouterLink" :to="…"`.

The bar is the card's white (the sidebar's near black in the dark theme), a little see-through
and blurred, with a hairline above: the colour of the status bar, the browser's bars and the
phone's own navigation, so it ends the screen instead of standing on it as a third grey. The
hairline is what parts it from a white card scrolling under it; keep it.

The bar covers the bottom of the page: pad the page's scrolling area with the `pb-tabbar`
utility (56 px and the home indicator, nothing from `md` up). «More» usually opens the
[Sidebar](./sidebar.html)'s phone sheet: give it `aria-expanded`.

<<< ./demos/TabBarPhone.vue

:::
