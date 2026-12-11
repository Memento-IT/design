<script setup lang="ts">
// Renderless, as reka's root was: a sheet is a dialog that slides in from an edge, so it shares the
// dialog's state (`v-model:open`, or `default-open`) and parts (../dialog/context.ts).
import { provideDialog, type DialogRootProps } from "../dialog/context";

const props = withDefaults(defineProps<DialogRootProps>(), { open: undefined, defaultOpen: false, modal: true });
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
