<script setup lang="ts">
// A group's label: small and grey, it labels; the entries are what is read.
import type { HTMLAttributes } from "vue";
import { inject, onBeforeUnmount } from "vue";
import { cn } from "../../lib/utils";
import { GROUP_KEY } from "./context";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const group = inject(GROUP_KEY, null);
if (group) group.labelled.value = true;
onBeforeUnmount(() => group && (group.labelled.value = false));
</script>

<template>
  <div
    :id="group?.labelId"
    :class="cn('flex items-center gap-2 px-2.5 pb-1 text-xs font-medium text-muted-foreground [&>svg]:size-3.5 [&>svg]:shrink-0', props.class)"
    data-slot="sidebar-group-label"
  >
    <slot />
  </div>
</template>
