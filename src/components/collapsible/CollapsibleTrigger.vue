<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { ChevronRight } from "lucide-vue-next";
import { computed } from "vue";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";
import { useCollapsible } from "./context";

/**
 * The button that folds and unfolds its Collapsible, with `aria-expanded` and `aria-controls`. On
 * its own it is a quiet line, grey until hovered, with a chevron that turns as it opens: put the
 * words in it, and a count or a summary after them. `as-child` lends the behaviour to the caller's
 * own button instead (no chevron, no look).
 */
const props = defineProps<{ asChild?: boolean; class?: HTMLAttributes["class"] }>();

const ctx = useCollapsible("CollapsibleTrigger");

const bind = computed(() => ({
    "data-slot": "collapsible-trigger",
    "data-state": ctx.open.value ? "open" : "closed",
    "data-disabled": ctx.disabled.value || undefined,
    "aria-expanded": ctx.open.value,
    "aria-controls": ctx.contentId,
    "onClick": () => {
        if (!ctx.disabled.value) ctx.setOpen(!ctx.open.value);
    },
}));
</script>

<template>
  <Slot
    v-if="asChild"
    :aria-disabled="ctx.disabled.value || undefined"
    v-bind="bind"
  >
    <slot :open="ctx.open.value" />
  </Slot>
  <button
    v-else
    :class="cn(
      'group/collapsible-trigger inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md text-left text-sm text-muted-foreground outline-none transition-colors duration-(--motion-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground pointer-coarse:min-h-11',
      props.class,
    )"
    :disabled="ctx.disabled.value || undefined"
    type="button"
    v-bind="bind"
  >
    <ChevronRight
      aria-hidden="true"
      class="size-3.5 shrink-0 transition-transform duration-(--motion-fast)"
      :class="ctx.open.value && 'rotate-90'"
    />
    <slot :open="ctx.open.value" />
  </button>
</template>
