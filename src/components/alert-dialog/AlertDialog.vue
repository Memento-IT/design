<script setup lang="ts">
// A dialog that asks: always modal, no close on an outside press, the cancel takes the focus.
import { provideDialog } from "../dialog/context";

const props = withDefaults(defineProps<{ open?: boolean; defaultOpen?: boolean }>(), { open: undefined, defaultOpen: false });
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const ctx = provideDialog(props, (e, open) => emit(e, open));
const close = () => ctx.setOpen(false);
</script>

<template>
  <slot
    :close="close"
    :open="ctx.open.value"
  />
</template>
