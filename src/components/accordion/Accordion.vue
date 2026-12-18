<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import OvAccordion from "openvue/accordion";
import { cn } from "../../lib/utils";

export type AccordionValue = string | number;

/**
 * Several folding sections where opening one closes the others (`multiple` lets several stay
 * open): a settings page's groups, a help page's questions. On OpenVue's Accordion, unstyled: it
 * gives the state and the keyboard (arrows, Home and End between the triggers). No box: the rows
 * have the soft hairline between them, as every list (theme.css, `rows`). `v-model` is the open
 * item's value (an array of them with `multiple`); without it the accordion keeps its own state,
 * from `default-value`.
 */
const props = withDefaults(
    defineProps<{
        modelValue?: AccordionValue | AccordionValue[] | null
        defaultValue?: AccordionValue | AccordionValue[] | null
        multiple?: boolean
        class?: HTMLAttributes["class"]
    }>(),
    { modelValue: undefined, defaultValue: undefined, multiple: false, class: undefined },
);
const emit = defineEmits<{ "update:modelValue": [value: AccordionValue | AccordionValue[] | null] }>();

// OpenVue adds to the array it was given in place (`push`): it gets a copy, so the caller's array
// changes only through `update:modelValue`.
const value = computed(() => {
    const v = props.modelValue !== undefined ? props.modelValue : props.defaultValue;
    return Array.isArray(v) ? [...v] : v;
});
function update (v: AccordionValue | AccordionValue[] | null | undefined) {
    emit("update:modelValue", Array.isArray(v) ? [...v] : (v ?? null));
}
</script>

<template>
  <OvAccordion
    :multiple="multiple"
    :pt="{ root: { 'data-slot': 'accordion', class: cn('rows', props.class) } }"
    unstyled
    :value="value as never"
    @update:value="update"
  >
    <slot />
  </OvAccordion>
</template>
