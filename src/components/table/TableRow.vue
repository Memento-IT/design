<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/**
 * A row, a hairline under it. It tints under the pointer only when the reader can act on it
 * (`interactive`: the row opens or picks something), so a row that only shows values stays still;
 * a selected row (`data-state="selected"`) keeps the tint. An interactive row also tints while a
 * control inside it has the keyboard's focus. The row's action is the app's (`@click`), and it
 * keeps a link or a button inside the row for the keyboard: a `<tr>` is not focusable.
 */
const props = defineProps<{
    class?: HTMLAttributes["class"]
    interactive?: boolean
}>();
</script>

<template>
  <tr
    :class="cn(
      'border-b transition-colors duration-(--motion-fast) data-[state=selected]:bg-accent',
      interactive && 'cursor-pointer hover:bg-accent has-[:focus-visible]:bg-accent',
      props.class,
    )"
    :data-interactive="interactive || undefined"
    data-slot="table-row"
  >
    <slot />
  </tr>
</template>
