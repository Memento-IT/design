<script setup lang="ts">
// The top of the sidebar: the app's mark and name, a switcher, a search row.
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <div
    :class="cn('flex shrink-0 flex-col gap-2 p-3', props.class)"
    data-slot="sidebar-header"
  >
    <slot />
  </div>
</template>
