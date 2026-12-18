<script setup lang="ts">
// The foot of the sidebar: settings and the person signed in. It stays while the menu scrolls.
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <div
    :class="cn('flex shrink-0 flex-col gap-2 p-3', props.class)"
    data-slot="sidebar-footer"
  >
    <slot />
  </div>
</template>
