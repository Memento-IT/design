<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { X } from "lucide-vue-next";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { closeButtonClass } from "./context";
import DialogClose from "./DialogClose.vue";
import DialogSurface from "./DialogSurface.vue";

defineOptions({
    inheritAttrs: false,
});

const props = defineProps<{
    class?: HTMLAttributes["class"]
    /** The ✕'s accessible name; by default the app's OpenVue locale (`aria.close`), else "Close". */
    closeLabel?: string
}>();
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    closeAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
    pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
    interactOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
}>();

const closeText = useLocaleWord(() => props.closeLabel, "aria.close", "Close");
</script>

<template>
  <!-- The mask is the scrolling backdrop and holds the panel. -->
  <DialogSurface
    v-bind="$attrs"
    :content-class="cn(
      'relative z-(--z-modal) grid w-full max-w-lg my-8 gap-4 border border-border bg-popover p-6 shadow-lg duration-(--motion-base) sm:rounded-xl md:w-full',
      props.class,
    )"
    overlay-class="fixed inset-0 z-(--z-modal) grid place-items-center overflow-y-auto bg-scrim data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
    overlay-slot-name="dialog-overlay"
    scroll
    slot-name="dialog-content"
    @close-auto-focus="emit('closeAutoFocus', $event)"
    @escape-key-down="emit('escapeKeyDown', $event)"
    @interact-outside="emit('interactOutside', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
    @pointer-down-outside="emit('pointerDownOutside', $event)"
  >
    <slot />

    <DialogClose
      :class="cn(closeButtonClass, 'top-4 right-4')"
    >
      <X />
      <span class="sr-only">{{ closeText }}</span>
    </DialogClose>
  </DialogSurface>
</template>
