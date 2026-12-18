<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/** The empty state's heading: an `h2` by default, as it stands in for a page's or a section's content; `as` sets the level. */
const props = withDefaults(defineProps<{
    as?: string | Component
    class?: HTMLAttributes["class"]
}>(), { as: "h2" });
</script>

<template>
  <component
    :is="as"
    :class="cn('m-0 text-lg font-medium tracking-tight [[data-slot=empty][data-size=sm]_&]:text-base', props.class)"
    data-slot="empty-title"
  >
    <slot />
  </component>
</template>
