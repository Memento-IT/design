<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/** The card's buttons: a settings group's Save, on the right with `justify-end`. */
const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <div
    :class="cn('flex flex-wrap items-center gap-2 px-5 [.border-t]:pt-5', props.class)"
    data-slot="card-footer"
  >
    <slot />
  </div>
</template>
