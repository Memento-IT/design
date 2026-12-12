<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { TabValue } from "./context";
import OvTabPanel from "openvue/tabpanel";
import { inject, onBeforeUnmount } from "vue";
import { cn } from "../../lib/utils";
import { TABS } from "./context";

const props = defineProps<{ value: TabValue; class?: HTMLAttributes["class"] }>();
// Mounted even while its tab is closed (only the content is lazy): the trigger may point at it.
const tabs = inject(TABS, null);
tabs?.panels.add(props.value);
onBeforeUnmount(() => tabs?.panels.delete(props.value));
</script>

<template>
  <OvTabPanel
    :pt="{
      root: ({ context }: { context: { active: boolean } }) => ({
        'data-slot': 'tabs-content',
        'data-state': context.active ? 'active' : 'inactive',
        class: cn('flex-1 outline-none', props.class),
      }),
    }"
    unstyled
    :value="value"
  >
    <slot />
  </OvTabPanel>
</template>
