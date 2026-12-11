<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <div
    :class="cn('col-start-2 text-muted-foreground [&_p]:leading-relaxed', props.class)"
    data-slot="alert-description"
  >
    <slot />
  </div>
</template>
