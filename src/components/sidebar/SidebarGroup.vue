<script setup lang="ts">
// A group of the menu's entries under a small grey label (`SidebarGroupLabel`), which names it for
// a screen reader (`role="group"`, `aria-labelledby`).
import type { HTMLAttributes } from "vue";
import { provide, ref, useId } from "vue";
import { cn } from "../../lib/utils";
import { GROUP_KEY } from "./context";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const labelId = `${useId()}-label`;
const labelled = ref(false);
provide(GROUP_KEY, { labelId, labelled });
</script>

<template>
  <div
    :aria-labelledby="labelled ? labelId : undefined"
    :class="cn('flex flex-col', props.class)"
    data-slot="sidebar-group"
    role="group"
  >
    <slot />
  </div>
</template>
