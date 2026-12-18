<script setup lang="ts">
// The page beside the sidebar: an inset panel on the frame from `md` up (the page's colour, rounded,
// a hairline round it, 8 px of frame showing), the whole screen on a phone, clear of the notch's
// sides in landscape. The app puts its top bar and its `<main>` in it.
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = withDefaults(defineProps<{ as?: string | Component; class?: HTMLAttributes["class"] }>(), { as: "div", class: undefined });
</script>

<template>
  <component
    :is="as"
    :class="cn(
      'flex min-w-0 flex-1 flex-col bg-background text-foreground pr-safe max-md:pl-safe md:my-2 md:mr-2 md:min-h-[calc(100dvh-1rem)] md:rounded-xl md:border md:border-border',
      props.class,
    )"
    data-slot="sidebar-inset"
  >
    <slot />
  </component>
</template>
