<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { contentClass, overlayClass } from "../dialog/context";
import DialogSurface from "../dialog/DialogSurface.vue";

defineOptions({
    inheritAttrs: false,
});

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
}>();
</script>

<template>
  <DialogSurface
    v-bind="$attrs"
    :content-class="cn(contentClass, props.class)"
    :dismissable="false"
    :overlay-class="overlayClass"
    overlay-slot-name="alert-dialog-overlay"
    role="alertdialog"
    slot-name="alert-dialog-content"
    @escape-key-down="emit('escapeKeyDown', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
  >
    <slot />
  </DialogSurface>
</template>
