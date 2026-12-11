<script setup lang="ts">
// Renderless, as reka's root was: it holds the open state (`v-model:open`, or `default-open`)
// that the trigger, the content and the close buttons share.
import { provideDialog, type DialogRootProps } from "./context";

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
