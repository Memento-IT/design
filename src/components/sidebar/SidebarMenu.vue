<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <ul
    :class="cn('m-0 flex list-none flex-col gap-0.5 p-0', props.class)"
    data-slot="sidebar-menu"
  >
    <slot />
  </ul>
</template>
