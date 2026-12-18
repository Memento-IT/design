<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <p
    :class="cn('m-0 text-sm text-muted-foreground', props.class)"
    data-slot="card-description"
  >
    <slot />
  </p>
</template>
