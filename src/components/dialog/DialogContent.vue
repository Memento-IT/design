<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { X } from "lucide-vue-next";
import { cn } from "../../lib/utils";
import { contentClass, overlayClass } from "./context";
import DialogClose from "./DialogClose.vue";
import DialogSurface from "./DialogSurface.vue";

defineOptions({
    inheritAttrs: false,
});

const props = withDefaults(defineProps<{ class?: HTMLAttributes["class"]; showCloseButton?: boolean }>(), {
    showCloseButton: true,
});
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
    pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
    interactOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
}>();
</script>

<template>
  <DialogSurface
    v-bind="$attrs"
    :content-class="cn(contentClass, props.class)"
    :overlay-class="overlayClass"
    overlay-slot-name="dialog-overlay"
    slot-name="dialog-content"
    @escape-key-down="emit('escapeKeyDown', $event)"
    @interact-outside="emit('interactOutside', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
    @pointer-down-outside="emit('pointerDownOutside', $event)"
  >
    <slot />

    <DialogClose
      v-if="showCloseButton"
      class="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-sm pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-[''] opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
    >
      <X />
      <span class="sr-only">Close</span>
    </DialogClose>
  </DialogSurface>
</template>
