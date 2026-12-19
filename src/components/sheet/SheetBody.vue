<script setup lang="ts">
// The sheet's middle: it scrolls when the content is taller than the room, while the header and
// the footer stay. Padded to line up with them; `pt-1` because a scroll box clips at its edge, and
// a field at the top would lose its border and its 3 px focus ring.
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <div
    :class="cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-4', props.class)"
    data-slot="sheet-body"
  >
    <slot />
  </div>
</template>
