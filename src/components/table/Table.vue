<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { useResizeObserver } from "@vueuse/core";
import { ref, useTemplateRef } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/**
 * The table in a box that scrolls sideways when the columns are wider than the page (a phone).
 * Only then is the box a named, focusable region (`role="region"`, `tabindex="0"`), so a keyboard
 * can scroll it (WCAG 2.1.1, axe's scrollable-region-focusable); its name is `label`, else the
 * locale's `memento.table`, else "Table".
 */
const props = defineProps<{
    label?: string
    class?: HTMLAttributes["class"]
}>();

const name = useLocaleWord(() => props.label, "memento.table", "Table");
const box = useTemplateRef<HTMLElement>("box");
const scrolls = ref(false);
const measure = () => {
    const el = box.value;
    scrolls.value = !!el && el.scrollWidth > el.clientWidth + 1;
};
useResizeObserver(box, measure);
</script>

<template>
  <div
    ref="box"
    :aria-label="scrolls ? name : undefined"
    class="relative w-full overflow-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    data-slot="table-container"
    :role="scrolls ? 'region' : undefined"
    :tabindex="scrolls ? 0 : undefined"
  >
    <table
      :class="cn('w-full caption-bottom text-sm', props.class)"
      data-slot="table"
    >
      <slot />
    </table>
  </div>
</template>
