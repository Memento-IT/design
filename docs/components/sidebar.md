---
title: Sidebar
description: The app's menu, in a column on the left of every page on a desktop and in a panel from the left on a phone, with the page set in beside it.
---

<script setup>
import SidebarPhone from "./demos/SidebarPhone.vue";
import SidebarShell from "./demos/SidebarShell.vue";
</script>

<Demo flush>
  <SidebarShell />
</Demo>

The frame every page sits in, as on this site: the menu on the frame's colour, the page a panel
set into it beside the menu. The menu lists the app's places, grouped under small grey labels;
the place on screen is tinted. Counts on the right are grey; one that waits on the reader is
orange.

**When to use**

- Every page of an app with more than a handful of places.
- Not for the steps of a task, nor for a page's own sections: those are [Tabs](./tabs.html).

<div class="tips">

::: tip Do
- Short names for the places, the ones people say, each with an icon.
- Settings and the person signed in at the foot.
:::

::: danger Don't
- A coloured count for a number that is only information.
- Actions in the menu. It goes places; the page's actions are in its header.
:::

</div>

## On a phone

<Demo center>
  <SidebarPhone />
</Demo>

On a phone the column would take the screen, so it waits behind a menu button in the page's top
bar and slides in from the left, over the page, when pressed. Choosing a place, Escape or a press
beside it puts it away. From a tablet's width up it is a column again.

::: details For developers

```ts
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, useSidebar,
} from "@memento/ui/sidebar";
```

The shell, once, around the app's `RouterView`:

```vue
<SidebarProvider>
  <Sidebar>
    <SidebarHeader><!-- the app's mark --></SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Devices</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem v-for="page in pages" :key="page.to">
            <SidebarMenuButton :as="RouterLink" :to="page.to" :active="route.path.startsWith(page.to)" :count="page.count">
              <template #icon><component :is="page.icon" /></template>
              {{ page.label }}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter><!-- settings, you --></SidebarFooter>
  </Sidebar>
  <SidebarInset>
    <header class="sticky top-0 z-(--z-bar) flex h-12 items-center gap-2 bg-background px-2 pt-safe">
      <SidebarTrigger />
      <!-- the breadcrumb -->
    </header>
    <main id="main" class="flex-1 px-4 pb-safe lg:px-8"><RouterView /></main>
  </SidebarInset>
</SidebarProvider>
```

| Part | Prop | What it does |
| --- | --- | --- |
| `SidebarProvider` | `v-model:open` | Whether the phone's menu is open; without it, it keeps its own. It closes when the route changes (with vue-router, read from the app's `$router`, not imported) and when the window grows past `md`. The frame: `min-h-dvh`, `bg-sidebar`. |
| `Sidebar` | `label` | The column's `aria-label` and the phone sheet's title. By default `memento.menu`, else «Menu». |
| | `class` / `sheet-class` | The desktop column (`w-60`, sticky, the window's height) / the phone's sheet (`w-72`). |
| `SidebarHeader` / `SidebarFooter` | `class` | Padded blocks above and below the menu, which stay. |
| `SidebarContent` | `as` (default `nav`), `class` | The menu between them, which scrolls. Give it an `aria-label` when the page has another `nav`. |
| `SidebarGroup` / `SidebarGroupLabel` | `class` | A group (`role="group"`) named by its small grey label. A group without a label is fine. |
| `SidebarMenu` / `SidebarMenuItem` | `class` | The `ul` and its `li`. |
| `SidebarMenuButton` | `as` (default `button`) / `as-child` | An entry: `:as="RouterLink" to="…"` or `as="a" href="…"` for a page. `as-child` lends its look to the one element in its slot, which then draws its own content. |
| | `active` | The page on screen: `aria-current="page"`, tinted (`bg-sidebar-accent`), its icon not grey. The app decides (a route and its children). |
| | `count` | A grey number on the right. |
| `SidebarTrigger` | `label`, `class` | The phone's menu button, for the top bar; hidden from `md` up. By default `memento.openMenu`, else «Open menu». Its default slot replaces the icon. |
| `SidebarInset` | `as` (default `div`), `class` | The page: `bg-background`, from `md` up an inset panel (`rounded-xl`, a hairline, 8 px of frame round it), on a phone the whole screen. |

`SidebarMenuButton`'s slots: the default one (the words, truncated), `icon` (16 px; grey unless
`active`) and `badge` (in place of `count`: an orange count for what waits on the reader, a
`StatusDot`). It is 32 px tall, 44 px under a finger.

`useSidebar()` returns `{ open, setOpen, isMobile }`: close the phone's menu from an entry that
does not change the route (a search row that opens a palette), or open it from elsewhere (a
phone's tab bar's «More»).

**Safe areas.** The column pads the left inset, the phone's sheet all of its edges, the inset the
right (and the left on a phone): a notch in landscape stays clear. The top and the bottom are the
app's: `pt-safe` on its top bar, `pb-safe` (or a tab bar's) at the foot of its `main`.

Not in it: folding the column to a rail of icons.

<<< ./demos/SidebarShell.vue

<<< ./demos/SidebarShellMenu.vue

<<< ./demos/SidebarPhone.vue

:::
