<script setup lang="ts">
// The navigation column. From `md` up: a fixed column (15 rem) on the frame's colour, as tall as
// the window and staying while the page scrolls. Below it: the same content in the kit's Sheet
// from the left, opened by `SidebarTrigger`. Its parts lay it out: `SidebarHeader` (the app's
// mark), `SidebarContent` (the menu, which scrolls) and `SidebarFooter` (settings, you).
import type { HTMLAttributes } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { Sheet, SheetContent, SheetTitle } from "../sheet";
import { useSidebar } from "./context";

const props = withDefaults(defineProps<{
    /** The sidebar's name (the column's `aria-label`, the phone sheet's title); by default `memento.menu`, else "Menu". */
    label?: string
    /** The desktop column. */
    class?: HTMLAttributes["class"]
    /** The phone's sheet. */
    sheetClass?: HTMLAttributes["class"]
}>(), { label: undefined, class: undefined, sheetClass: undefined });

defineOptions({ inheritAttrs: false });

const ctx = useSidebar();
const name = useLocaleWord(() => props.label, "memento.menu", "Menu");
</script>

<template>
  <aside
    v-bind="$attrs"
    :aria-label="name"
    :class="cn('sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-sidebar pl-safe text-sidebar-foreground md:flex', props.class)"
    data-slot="sidebar"
  >
    <slot />
  </aside>
  <Sheet
    :open="ctx.open.value"
    @update:open="ctx.setOpen"
  >
    <SheetContent
      :class="cn('w-72 gap-0 bg-sidebar p-0 pt-safe pb-safe pl-safe text-sidebar-foreground', props.sheetClass)"
      side="left"
    >
      <SheetTitle class="sr-only">
        {{ name }}
      </SheetTitle>
      <div
        class="flex h-full min-h-0 flex-col"
        data-slot="sidebar"
      >
        <slot />
      </div>
    </SheetContent>
  </Sheet>
</template>
