<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { computed } from "vue";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";

/**
 * One tab of a `TabBar`: an icon (the `icon` slot) over its word, 56px tall, the whole tab the
 * target. `active` is the page on screen (`aria-current="page"`, in the text colour; the others are
 * grey). `count` puts a small number at the icon's corner: `warning` (orange) for what waits on the
 * reader, `default` for a plain count; `countLabel` says what it counts to a screen reader. A link by default (`as="a"`, `:as="RouterLink"`, or
 * `as-child`); `as="button"` for «More», which opens a sheet (give it `aria-expanded`).
 */
const props = withDefaults(
    defineProps<{
        as?: string | Component
        asChild?: boolean
        active?: boolean
        count?: number | string
        countTone?: "default" | "warning"
        /** What the count is, for a screen reader («3 unread»): read in place of the bare number. */
        countLabel?: string
        class?: HTMLAttributes["class"]
    }>(),
    { as: "a", countTone: "default" },
);

const classes = computed(() =>
    cn(
        "relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-2xs font-medium no-underline outline-none transition-colors duration-(--motion-fast) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&_svg:not([class*='size-'])]:size-5 [&_svg]:shrink-0",
        props.active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        props.class,
    ),
);
const shown = computed(() => props.count !== undefined && props.count !== null && props.count !== 0 && props.count !== "");
</script>

<template>
  <Slot
    v-if="asChild"
    :aria-current="active ? 'page' : undefined"
    :class="classes"
    data-slot="tab-bar-item"
  >
    <slot />
  </Slot>
  <component
    :is="as"
    v-else
    :aria-current="active ? 'page' : undefined"
    :class="classes"
    data-slot="tab-bar-item"
    :type="as === 'button' ? 'button' : undefined"
  >
    <span
      aria-hidden="true"
      class="flex"
    ><slot name="icon" /></span>
    <span class="max-w-full truncate px-1"><slot /></span>
    <span
      v-if="shown"
      :aria-hidden="countLabel ? 'true' : undefined"
      :class="cn(
        'absolute top-1.5 left-[calc(50%+0.375rem)] min-w-4 rounded-full px-1 text-center font-mono text-2xs leading-4 font-semibold tabular-nums',
        countTone === 'warning' ? 'bg-warning text-on-warning' : 'bg-primary text-primary-foreground',
      )"
      data-slot="tab-bar-count"
    >{{ count }}</span>
    <span
      v-if="shown && countLabel"
      class="sr-only"
    >, {{ countLabel }}</span>
  </component>
</template>
