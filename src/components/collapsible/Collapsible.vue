<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { provideCollapsible, type CollapsibleRootProps } from "./context";

/**
 * Something that folds open in place under its trigger: a draft, a config, a table behind a chart.
 * The root holds the state (`v-model:open`, or its own from `default-open`) that its trigger and
 * content share, and draws nothing of its own: a `div` (or `as`, a `section`) with `data-state`.
 * `disabled` keeps it as it is. For several of these where opening one closes the others, Accordion.
 */
const props = withDefaults(defineProps<CollapsibleRootProps & { as?: string; class?: HTMLAttributes["class"] }>(), {
    open: undefined,
    defaultOpen: false,
    disabled: false,
    as: "div",
    class: undefined,
});
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const ctx = provideCollapsible(props, (e, open) => emit(e, open));
</script>

<template>
  <component
    :is="as"
    :class="cn(props.class)"
    :data-disabled="disabled || undefined"
    data-slot="collapsible"
    :data-state="ctx.open.value ? 'open' : 'closed'"
  >
    <slot :open="ctx.open.value" />
  </component>
</template>
