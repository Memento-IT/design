<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <tr
    :class="cn('hover:bg-accent data-[state=selected]:bg-accent border-b transition-colors', props.class)"
    data-slot="table-row"
  >
    <slot />
  </tr>
</template>
