<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <li
    :class="cn('relative', props.class)"
    data-slot="sidebar-menu-item"
  >
    <slot />
  </li>
</template>
