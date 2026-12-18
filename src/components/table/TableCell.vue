<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import type { TableAlign } from ".";

/** A cell. `align="right"` for a number: on the right, in figures of one width, so they line up. */
const props = defineProps<{
    class?: HTMLAttributes["class"]
    align?: TableAlign
}>();
</script>

<template>
  <td
    :class="
      cn(
        'p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5',
        align === 'right' && 'text-right tabular-nums',
        align === 'left' && 'text-left',
        props.class,
      )
    "
    :data-align="align"
    data-slot="table-cell"
  >
    <slot />
  </td>
</template>
