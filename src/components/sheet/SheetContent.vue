<script setup lang="ts">
// The dialog's surface (../dialog/DialogSurface.vue: OpenVue's Dialog with reka's Escape, outside
// press, first and last focus and scroll lock), drawn as a panel on one edge that slides in.
// OpenVue's Drawer is the same Dialog with a header, a close button and a mask placed by inline
// flex styles: nothing the sheet keeps, so it is not used.
//
// It slides on `ease-drawer`, 400 ms in and 300 ms out, and its backdrop fades on the same curve and
// times (`sheetOverlayClass`): at 300 / 200 ms the curve, which does most of its travel in its first
// fifth, landed the panel in four frames and then crept, and took it away too fast to see it go.
//
// From the bottom it is a phone's sheet: rounded top corners, a grab handle, at most 92% of the
// screen's height with `SheetBody` scrolling between a header and a footer that stay, clear of the
// home indicator, and dragging its handle or header down dismisses it (./drag.ts). It is a phone's
// surface: on a desktop the same panel comes from the side, and the app switches `side` at its own
// breakpoint. A sheet holding unsaved edits asks before it lets them go (refuse `update:open`).
import type { HTMLAttributes } from "vue";
import { X } from "lucide-vue-next";
import { computed } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { closeButtonClass, sheetOverlayClass, useDialog } from "../dialog/context";
import DialogClose from "../dialog/DialogClose.vue";
import DialogSurface from "../dialog/DialogSurface.vue";
import { useSheetDrag } from "./drag";

defineOptions({
    inheritAttrs: false,
});

const props = withDefaults(defineProps<{
    class?: HTMLAttributes["class"]
    side?: "top" | "right" | "bottom" | "left"
    /** Leave out the corner ✕, when the content has a header with its own (#187). */
    hideClose?: boolean
    /**
     * Whether the reader may close it themselves: Escape, a press outside, the ✕ and, from the
     * bottom, a drag down. When false only the app closes it (`v-model:open`), and a drag only gives.
     */
    dismissable?: boolean
    /** The ✕'s accessible name; by default the app's OpenVue locale (`aria.close`), else "Close". */
    closeLabel?: string
}>(), {
    side: "right",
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

const ctx = useDialog("SheetContent");
const drag = useSheetDrag({
    enabled: () => props.side === "bottom",
    dismissable: () => props.dismissable,
    dismiss: () => ctx.setOpen(false),
    isOpen: () => ctx.open.value,
});

function onEscape (event: KeyboardEvent) {
    emit("escapeKeyDown", event);
    if (!props.dismissable) event.preventDefault();
}

const panelClass = computed(() => cn(
    "bg-card data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-(--z-modal) flex flex-col gap-4 shadow-lg ease-drawer data-[state=closed]:duration-(--motion-drawer-out) data-[state=open]:duration-(--motion-drawer-in)",
    props.side === "right"
    && "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
    props.side === "left"
    && "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
    props.side === "top"
    && "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
    // The header takes the drag, so a finger on it moves the sheet, not the page (touch-none).
    props.side === "bottom"
    && "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto max-h-[92dvh] gap-0 rounded-t-xl border-t pt-3 pb-[env(safe-area-inset-bottom)] [&>[data-slot=sheet-header]]:touch-none [&>[data-slot=sheet-header]]:select-none",
    props.class,
));
</script>

<template>
  <DialogSurface
    v-bind="$attrs"
    :content-class="panelClass"
    :data-side="side"
    :dismissable="dismissable"
    :overlay-class="sheetOverlayClass(side)"
    overlay-slot-name="sheet-overlay"
    slot-name="sheet-content"
    @close-auto-focus="emit('closeAutoFocus', $event)"
    @escape-key-down="onEscape"
    @interact-outside="emit('interactOutside', $event)"
    @open-auto-focus="emit('openAutoFocus', $event)"
    @pointer-down-outside="emit('pointerDownOutside', $event)"
    @pointercancel="drag.onPointerCancel"
    @pointerdown="drag.onPointerDown"
    @pointermove="drag.onPointerMove"
    @pointerup="drag.onPointerUp"
  >
    <div
      v-if="side === 'bottom'"
      aria-hidden="true"
      class="absolute inset-x-0 top-0 flex h-6 cursor-grab touch-none justify-center pt-2 active:cursor-grabbing"
      data-slot="sheet-handle"
    >
      <div class="h-1 w-10 rounded-full bg-muted-foreground/30" />
    </div>

    <slot />

    <DialogClose
      v-if="!hideClose && dismissable"
      :class="cn(closeButtonClass, side === 'bottom' ? 'top-6 right-3' : 'top-3 right-3')"
      data-slot="sheet-close"
    >
      <X />
      <span class="sr-only">{{ closeText }}</span>
    </DialogClose>
  </DialogSurface>
</template>
