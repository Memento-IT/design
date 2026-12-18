<script setup lang="ts">
// One entry of the menu: an icon, its words, and on the right a count. 32 px tall, 44 px under a
// finger. The current page's entry is tinted and says so (`aria-current="page"`); the other
// entries' icons are grey, so the navigation recedes. A link to a page is `:as="RouterLink"` (or
// `as="a"`); `as-child` lends the entry's look to the one element in its slot instead.
import type { Component, HTMLAttributes } from "vue";
import { computed } from "vue";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";

const props = withDefaults(defineProps<{
    as?: string | Component
    asChild?: boolean
    /** The page on screen is this entry's. */
    active?: boolean
    /** A count on the right, grey (the `badge` slot for one that waits on the reader). */
    count?: number | string
    class?: HTMLAttributes["class"]
}>(), { as: "button", asChild: false, active: false, count: undefined, class: undefined });

defineSlots<{
    default?: () => unknown
    /** The entry's icon, before its words. */
    icon?: () => unknown
    /** In place of the count: a badge, a status mark. */
    badge?: () => unknown
}>();

const bind = computed(() => ({
    "class": cn(
        "flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-sidebar-foreground/80 no-underline outline-none transition-colors duration-(--motion-fast) hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring pointer-coarse:min-h-11 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        props.active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
        props.class,
    ),
    "type": props.as === "button" && !props.asChild ? "button" : undefined,
    "aria-current": props.active ? "page" as const : undefined,
    "data-active": props.active || undefined,
    "data-slot": "sidebar-menu-button",
}));
</script>

<template>
  <Slot
    v-if="asChild"
    v-bind="bind"
  >
    <slot />
  </Slot>
  <component
    :is="as"
    v-else
    v-bind="bind"
  >
    <span
      v-if="$slots.icon"
      :class="cn('flex shrink-0', !active && 'text-muted-foreground')"
      data-slot="sidebar-menu-icon"
    ><slot name="icon" /></span>
    <span class="min-w-0 flex-1 truncate"><slot /></span>
    <span
      v-if="$slots.badge"
      class="flex shrink-0 items-center"
      data-slot="sidebar-menu-badge"
    ><slot name="badge" /></span>
    <span
      v-else-if="count !== undefined && count !== ''"
      class="shrink-0 font-mono text-xs text-muted-foreground tabular-nums"
      data-slot="sidebar-menu-badge"
    >{{ count }}</span>
  </component>
</template>
