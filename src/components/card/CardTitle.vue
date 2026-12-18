<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/**
 * The card's title: an `h3` by default, under a page's `h2` sections; `as` sets the level the
 * page needs (`h2` for a card that is a section of its own, `div` for no heading at all).
 */
const props = withDefaults(defineProps<{
    as?: string
    class?: HTMLAttributes["class"]
}>(), { as: "h3" });
</script>

<template>
  <component
    :is="as"
    :class="cn('m-0 text-base leading-snug font-semibold', props.class)"
    data-slot="card-title"
  >
    <slot />
  </component>
</template>
