<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { ChevronDown } from "lucide-vue-next";
import OvAccordionHeader from "openvue/accordionheader";
import { cn } from "../../lib/utils";

/**
 * An Accordion item's header: a heading (`h3` unless `level` says otherwise, to fit the page's
 * outline) wrapping the button, so screen readers can jump between sections, the chevron at its
 * end turning as it opens. Put the words in it, and a count or a short summary after them.
 */
const props = withDefaults(defineProps<{ level?: 2 | 3 | 4 | 5 | 6; class?: HTMLAttributes["class"] }>(), { level: 3, class: undefined });
</script>

<template>
  <component
    :is="`h${level}`"
    class="m-0 flex text-sm"
    data-slot="accordion-header"
  >
    <OvAccordionHeader
      :pt="{
        root: ({ context }: { context: { active: boolean } }) => ({
          'data-slot': 'accordion-trigger',
          'data-state': context.active ? 'open' : 'closed',
          class: cn(
            'group/accordion-trigger flex flex-1 cursor-pointer items-center gap-2 rounded-md py-3 text-left font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11',
            props.class,
          ),
        }),
      }"
      unstyled
    >
      <template #default>
        <span class="flex min-w-0 flex-1 items-center gap-2"><slot /></span>
      </template>
      <template #toggleicon>
        <ChevronDown
          aria-hidden="true"
          class="size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-(--motion-fast) group-hover/accordion-trigger:text-foreground group-data-[state=open]/accordion-trigger:rotate-180"
        />
      </template>
    </OvAccordionHeader>
  </component>
</template>
