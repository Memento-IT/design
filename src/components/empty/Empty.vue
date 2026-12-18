<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, provide } from "vue";
import { cn } from "../../lib/utils";
import { EMPTY_SIZE } from "./context";

/** `sm`: a compact empty state, for a card, a panel or a picker's list rather than a page. */
const props = withDefaults(defineProps<{
    size?: "default" | "sm"
    class?: HTMLAttributes["class"]
}>(), { size: "default" });
provide(EMPTY_SIZE, computed(() => props.size));
</script>

<template>
  <div
    :class="cn(
      'flex min-w-0 flex-1 flex-col items-center justify-center text-balance rounded-lg border-dashed text-center',
      size === 'sm' ? 'gap-3 p-4' : 'gap-6 p-6 md:p-12',
      props.class,
    )"
    :data-size="size"
    data-slot="empty"
  >
    <slot />
  </div>
</template>
