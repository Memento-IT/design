<script setup lang="ts">
// Renderless, as reka's root was: it holds the open state (`v-model:open`, or `default-open`) that
// the trigger and the content share.
import { providePopover, type PopoverRootProps } from "./context";

const props = withDefaults(defineProps<PopoverRootProps>(), { open: undefined, defaultOpen: false });
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const ctx = providePopover(props, (e, open) => emit(e, open));
const close = () => ctx.setOpen(false);
</script>

<template>
  <slot
    :close="close"
    :open="ctx.open.value"
  />
</template>
