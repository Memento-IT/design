<script setup lang="ts">
// The backdrop on its own. `DialogContent` does not use it: the open dialog's mask (OpenVue's)
// carries the same classes.
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { overlayClass, useDialog } from "./context";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const ctx = useDialog("DialogOverlay");
</script>

<template>
  <div
    v-if="ctx.open.value && ctx.modal.value"
    :class="cn(overlayClass, props.class)"
    data-slot="dialog-overlay"
    data-state="open"
  >
    <slot />
  </div>
</template>
