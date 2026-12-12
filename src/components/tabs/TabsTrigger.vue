<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { TabValue } from "./context";
import OvTab from "openvue/tab";
import { inject } from "vue";
import { cn, touchTarget } from "../../lib/utils";
import { TABS } from "./context";

const props = defineProps<{ value: TabValue; disabled?: boolean; class?: HTMLAttributes["class"] }>();
const tabs = inject(TABS, null);

/** A left press picks the tab at once, as reka's did; OpenVue's own pick is on click. */
function press (event: MouseEvent) {
    if (props.disabled || event.button !== 0 || event.ctrlKey) return;
    tabs?.select(props.value);
}
</script>

<template>
  <OvTab
    :disabled="disabled"
    :pt="{
      root: ({ context }: { context: { active: boolean } }) => ({
        'data-slot': 'tabs-trigger',
        'data-state': context.active ? 'active' : 'inactive',
        // OpenVue always names a panel; a tab with none (tabs as a filter) must not point at one.
        ...(tabs?.panels.has(props.value) ? {} : { 'aria-controls': undefined }),
        class: cn(
          `data-[state=active]:bg-card dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-3 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
          touchTarget,
          props.class,
        ),
      }),
    }"
    unstyled
    :value="value"
    @mousedown="press"
  >
    <slot />
  </OvTab>
</template>
