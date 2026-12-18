<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/** The title and its description, with an optional CardAction at the top right. */
const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <div
    :class="cn('grid auto-rows-min items-start gap-1 px-5 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-5', props.class)"
    data-slot="card-header"
  >
    <slot />
  </div>
</template>
