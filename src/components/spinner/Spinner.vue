<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { LoaderCircle } from "lucide-vue-next";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { spinnerVariants, type SpinnerSize, type SpinnerTone } from ".";

/**
 * Something is on its way and we cannot say how far it has got: a turning ring. A `role="status"`
 * named «Loading» (the locale's `memento.loading`, or `label`). `decorative` hides it from screen
 * readers, for a place that already says it (a button that is `aria-busy`). Grey by default; `info`
 * (blue) only when it is the product at work, as the colour rule says. Under reduced motion it
 * keeps turning, slower (`data-keep-motion`): a still ring would say nothing is happening.
 */
const props = withDefaults(
    defineProps<{ label?: string; size?: SpinnerSize; tone?: SpinnerTone; decorative?: boolean; class?: HTMLAttributes["class"] }>(),
    { label: undefined, size: "default", tone: "muted", decorative: false, class: undefined },
);

const name = useLocaleWord(() => props.label, "memento.loading", "Loading");
</script>

<template>
  <span
    :aria-hidden="decorative || undefined"
    :aria-label="decorative ? undefined : name"
    :class="cn(spinnerVariants({ size, tone }), props.class)"
    data-keep-motion
    data-slot="spinner"
    :role="decorative ? undefined : 'status'"
  >
    <LoaderCircle
      aria-hidden="true"
      class="size-full animate-spin motion-reduce:[animation-duration:2.5s]"
    />
  </span>
</template>
