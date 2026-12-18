<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import OvAccordionContent from "openvue/accordioncontent";
import { cn } from "../../lib/utils";
import { foldBox, foldInner, foldTransition } from "../collapsible/fold";

/**
 * What an Accordion item folds, with the Collapsible's motion: it grows to its height and shrinks
 * back. It stays in the page while folded, hidden and `inert`, so what was typed in it is kept.
 * A region named by its trigger. `class` is on the box inside the fold.
 */
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <OvAccordionContent
    :pt="{
      root: ({ context }: { context: { active: boolean } }) => ({
        'data-slot': 'accordion-content',
        'data-state': context.active ? 'open' : 'closed',
        'inert': !context.active,
        'class': foldBox,
      }),
      contentWrapper: { class: foldInner },
      content: { class: cn('pb-3 text-sm', props.class) },
      transition: foldTransition,
    }"
    unstyled
  >
    <slot />
  </OvAccordionContent>
</template>
