<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import OvAccordionPanel from "openvue/accordionpanel";
import { cn } from "../../lib/utils";
import type { AccordionValue } from "./Accordion.vue";

/** One section of an Accordion: its trigger and its content. `value` names it in the `v-model`. */
const props = defineProps<{ value: AccordionValue; disabled?: boolean; class?: HTMLAttributes["class"] }>();
</script>

<template>
  <OvAccordionPanel
    :disabled="disabled"
    :pt="{
      root: ({ context }: { context: { active: boolean } }) => ({
        'data-slot': 'accordion-item',
        'data-state': context.active ? 'open' : 'closed',
        'data-disabled': disabled || undefined,
        class: cn(props.class),
      }),
    }"
    unstyled
    :value="value"
  >
    <slot />
  </OvAccordionPanel>
</template>
