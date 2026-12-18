<script setup lang="ts">
// The menu, between the header and the footer: it scrolls when it is taller than the window. A
// `<nav>` by default; give it an `aria-label` when the page has another.
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = withDefaults(defineProps<{ as?: string | Component; class?: HTMLAttributes["class"] }>(), { as: "nav", class: undefined });
</script>

<template>
  <component
    :is="as"
    :class="cn('flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-1', props.class)"
    data-slot="sidebar-content"
  >
    <slot />
  </component>
</template>
