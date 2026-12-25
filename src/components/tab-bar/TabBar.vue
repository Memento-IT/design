<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/**
 * A phone's way around: three to five `TabBarItem`s at the bottom of the screen, at the thumb,
 * clear of the home indicator (`pb-safe`), in the card's white and, dark, the sidebar's near black:
 * the colours of the system bars around it, so the bar reads as the foot of the phone rather than
 * a grey strip above it. Below `md` only; from `md` up the sidebar is the way
 * around. It sits over the bottom of the page on the `--z-tabbar` layer, so the page pads for it
 * (`pb-tabbar` below, or its own). A `<nav>`: give it its name (`label`, else the locale's
 * `memento.tabBar`, else "Tabs"). The last item is often «More», a button that opens the whole
 * navigation (the sidebar's sheet).
 */
const props = defineProps<{ label?: string; class?: HTMLAttributes["class"] }>();
const name = useLocaleWord(() => props.label, "memento.tabBar", "Tabs");
</script>

<template>
  <nav
    :aria-label="name"
    :class="cn(
      'fixed inset-x-0 bottom-0 z-(--z-tabbar) flex border-t border-border bg-card/90 pb-safe pl-safe pr-safe backdrop-blur dark:border-sidebar-border dark:bg-sidebar/95 md:hidden',
      props.class,
    )"
    data-slot="tab-bar"
  >
    <slot />
  </nav>
</template>
