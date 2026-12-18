<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { computed, inject } from "vue";
import { cn } from "../../lib/utils";
import { EMPTY_SIZE } from "./context";

/** The empty state's heading: an `h2` by default, as it stands in for a page's or a section's content; `as` sets the level. */
const props = withDefaults(defineProps<{
    as?: string | Component
    class?: HTMLAttributes["class"]
}>(), { as: "h2" });
const size = inject(EMPTY_SIZE, undefined);
const small = computed(() => size?.value === "sm");
</script>

<template>
  <component
    :is="as"
    :class="cn('m-0 text-lg font-medium tracking-tight', small && 'text-base', props.class)"
    data-slot="empty-title"
  >
    <slot />
  </component>
</template>
