<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/** A form label. Beside a disabled control it greys out: `peer-disabled:` for a native input, `peer-data-[disabled]:` for the kit's Checkbox and Switch (a box over a native input, `data-disabled` on the box). */
const props = defineProps<{ for?: string; class?: HTMLAttributes["class"] }>();

/** A double click selects no text (the control beside it is what was meant). */
function mousedown (event: MouseEvent) {
    if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
}
</script>

<template>
  <label
    :class="
      cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-data-[disabled]:cursor-not-allowed peer-data-[disabled]:opacity-50',
        props.class,
      )
    "
    data-slot="label"
    :for="props.for"
    @mousedown="mousedown"
  >
    <slot />
  </label>
</template>
