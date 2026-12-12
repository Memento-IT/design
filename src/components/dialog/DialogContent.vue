<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { X } from "lucide-vue-next";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { contentClass, overlayClass } from "./context";
import DialogClose from "./DialogClose.vue";
import DialogSurface from "./DialogSurface.vue";

defineOptions({
    inheritAttrs: false,
});

const props = withDefaults(defineProps<{
    class?: HTMLAttributes["class"]
    showCloseButton?: boolean
    /**
     * Whether the reader may close it themselves: Escape, a press outside and the ✕. When false
     * only the app closes it (`v-model:open`): a form that is saving, a step that must be answered.
     */
    dismissable?: boolean
    /** The ✕'s accessible name; by default the app's OpenVue locale (`aria.close`), else "Close". */
    closeLabel?: string
}>(), {
    showCloseButton: true,
    dismissable: true,
});
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    closeAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
    pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
    interactOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
}>();

const closeText = useLocaleWord(() => props.closeLabel, "aria.close", "Close");

function onEscape (event: KeyboardEvent) {
    emit("escapeKeyDown", event);
    if (!props.dismissable) event.preventDefault();
}
</script>

<template>
  <DialogSurface
    v-bind="$attrs"
    :content-class="cn(contentClass, props.class)"
    :dismissable="dismissable"
    :overlay-class="overlayClass"
    overlay-slot-name="dialog-overlay"
    slot-name="dialog-content"
    @close-auto-focus="emit('closeAutoFocus', $event)"
    @escape-key-down="onEscape"
    @interact-outside="emit('interactOutside', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
    @pointer-down-outside="emit('pointerDownOutside', $event)"
  >
    <slot />

    <DialogClose
      v-if="showCloseButton && dismissable"
      class="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-sm pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5 pointer-coarse:after:content-[''] opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
    >
      <X />
      <span class="sr-only">{{ closeText }}</span>
    </DialogClose>
  </DialogSurface>
</template>
