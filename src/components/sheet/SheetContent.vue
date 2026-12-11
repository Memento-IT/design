<script setup lang="ts">
// The dialog's surface (../dialog/DialogSurface.vue: OpenVue's Dialog with reka's Escape, outside
// press, first and last focus and scroll lock), drawn as a panel on one edge that slides in.
// OpenVue's Drawer is the same Dialog with a header, a close button and a mask placed by inline
// flex styles: nothing the sheet keeps, so it is not used.
import type { HTMLAttributes } from "vue";
import { X } from "lucide-vue-next";
import { cn } from "../../lib/utils";
import { overlayClass } from "../dialog/context";
import DialogClose from "../dialog/DialogClose.vue";
import DialogSurface from "../dialog/DialogSurface.vue";

defineOptions({
    inheritAttrs: false,
});

const props = withDefaults(defineProps<{
    class?: HTMLAttributes["class"]
    side?: "top" | "right" | "bottom" | "left"
    /** Leave out the corner ✕, when the content has a header with its own (#187). */
    hideClose?: boolean
}>(), {
    side: "right",
});
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    closeAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
    pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
    interactOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
}>();
</script>

<template>
  <DialogSurface
    v-bind="$attrs"
    :content-class="cn(
      'bg-card data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-(--z-modal) flex flex-col gap-4 shadow-lg ease-drawer data-[state=closed]:duration-200 data-[state=open]:duration-300',
      side === 'right'
        && 'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
      side === 'left'
        && 'data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
      side === 'top'
        && 'data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b',
      side === 'bottom'
        && 'data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t',
      props.class)"
    :overlay-class="overlayClass"
    overlay-slot-name="sheet-overlay"
    slot-name="sheet-content"
    @close-auto-focus="emit('closeAutoFocus', $event)"
    @escape-key-down="emit('escapeKeyDown', $event)"
    @interact-outside="emit('interactOutside', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
    @pointer-down-outside="emit('pointerDownOutside', $event)"
  >
    <slot />

    <DialogClose
      v-if="!hideClose"
      class="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-sm pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-[''] opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none"
      data-slot="sheet-close"
    >
      <X class="size-4" />
      <span class="sr-only">Close</span>
    </DialogClose>
  </DialogSurface>
</template>
