<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/**
 * A panel on the page: a settings form's group, or a standalone panel (a summary beside a list,
 * a figure with its label). Never around a list (a list is rows with hairlines, no box) and never
 * a card inside a card. White in light, a step lighter than the page in dark; a hairline edge and
 * at most the faintest shadow. Its parts: CardHeader (CardTitle, CardDescription, CardAction),
 * CardContent, CardFooter, each padded to the same edge.
 */
const props = defineProps<{
    class?: HTMLAttributes["class"]
}>();
</script>

<template>
  <div
    :class="cn('flex flex-col gap-4 rounded-xl border border-border bg-card py-5 text-card-foreground shadow-xs', props.class)"
    data-slot="card"
  >
    <slot />
  </div>
</template>
