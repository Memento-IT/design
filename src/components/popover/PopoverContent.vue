<script setup lang="ts">
// The panel, on OpenVue's Popover: its portal, z-index (the kit's overlay band, main.ts) and
// outside click. Placed by `useFloating` (OpenVue only puts it below, left-aligned, and closes it
// when the page scrolls or resizes); the first focus and the focus back to the trigger are reka's.
// Non-modal, as reka's: OpenVue's focus trap is taken off, Tab past the panel's end goes on in the
// page after the trigger, and the focus going anywhere but the panel or the trigger closes it.
import type { HTMLAttributes } from "vue";
import { useEventListener } from "@vueuse/core";
import OvPopover from "openvue/popover";
import { computed, nextTick, onMounted, useAttrs, useTemplateRef, watch } from "vue";
import { cn } from "../../lib/utils";
import { useFloating, type Align, type Side } from "../../lib/floating";
import { usePopover } from "./context";

defineOptions({
    inheritAttrs: false,
});

const props = withDefaults(defineProps<{
    class?: HTMLAttributes["class"]
    side?: Side
    align?: Align
    sideOffset?: number
    alignOffset?: number
    collisionPadding?: number
}>(), {
    side: "bottom",
    align: "center",
    sideOffset: 4,
    alignOffset: 0,
    collisionPadding: 0,
});
const emit = defineEmits<{
    openAutoFocus: [event: Event]
    closeAutoFocus: [event: Event]
}>();

const attrs = useAttrs();
const ctx = usePopover("PopoverContent");

/** The part of OpenVue's Popover instance this drives. */
interface PopoverInstance {
    visible: boolean
    container: HTMLElement | null
    show: (event: { currentTarget: EventTarget | null }, target?: HTMLElement) => void
    hide: () => void
    alignOverlay: () => void
    unbindScrollListener: () => void
    unbindResizeListener: () => void
}
const ov = useTemplateRef<PopoverInstance>("ov");

// The state drives OpenVue's (its own is internal: `show` / `hide`).
function sync (open: boolean) {
    const p = ov.value;
    const trigger = ctx.trigger.value;
    if (!p) return;
    if (open && !p.visible && trigger) p.show({ currentTarget: trigger }, trigger);
    else if (!open && p.visible) p.hide();
}
watch(() => ctx.open.value, sync, { flush: "post" });
onMounted(() => {
    // OpenVue's own alignment (below, left-aligned, an inline transform-origin), which it runs again
    // whenever the panel resizes, would fight `useFloating`'s.
    if (ov.value) ov.value.alignOverlay = () => {};
    sync(ctx.open.value);
});

const floating = useFloating(() => ({
    side: props.side,
    align: props.align,
    sideOffset: props.sideOffset,
    alignOffset: props.alignOffset,
    collisionPadding: props.collisionPadding,
}));

// However OpenVue closed it (Escape, an outside click), the state follows. Closed with the focus
// inside, it goes back to the trigger, as in reka; a click outside leaves it where it went.
watch(() => ov.value?.visible, (visible, was) => {
    // Shown: the trap's directive is mounted with the panel, in the flush this waits for.
    if (visible) {
        void nextTick(() => ov.value?.container && untrap(ov.value.container));
        return;
    }
    if (!was) return;
    floating.release();
    const panel = ov.value?.container;
    const active = document.activeElement;
    const inside = !!active && !!panel?.contains(active);
    const event = new Event("popover.closeAutoFocus", { cancelable: true });
    emit("closeAutoFocus", event);
    if (inside && !event.defaultPrevented) ctx.trigger.value?.focus({ preventScroll: true });
    if (ctx.open.value) ctx.setOpen(false);
}, { flush: "sync" });

// Escape: OpenVue's own listener is bound by its enter transition, and only for `event.code`. Here it
// is closed in the capture phase and the key marked handled, so the sheet or dialog it was opened
// from (our layers skip a prevented Escape) stays open.
useEventListener(document, "keydown", (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !ctx.open.value) return;
    event.preventDefault();
    ctx.setOpen(false);
}, { capture: true });

/** What Tab stops on in `root`, in document order. */
function tabbables (root: Element): HTMLElement[] {
    return [...root.querySelectorAll<HTMLElement>("*")].filter(
        el => el.tabIndex >= 0 && !(el as HTMLInputElement).disabled && !el.closest("[inert]"),
    );
}

/** reka's first focus: the first tabbable in the panel, else the panel. */
function focusFirst (panel: HTMLElement) {
    const event = new Event("popover.openAutoFocus", { cancelable: true });
    emit("openAutoFocus", event);
    if (event.defaultPrevented) return
    ;(tabbables(panel)[0] ?? panel).focus({ preventScroll: true });
}

/** OpenVue's focus trap off: its two sentinels (Tab wrapping round) and its observer (the focus pulled back in). */
function untrap (panel: HTMLElement & { $_pfocustrap_mutationobserver?: MutationObserver }) {
    panel.$_pfocustrap_mutationobserver?.disconnect();
    for (const el of [...panel.children]) {
        if (el.hasAttribute("data-p-hidden-focusable")) el.remove();
    }
}

/**
 * The panel is at the end of the body, so Tab would leave it for the browser's chrome: past its end
 * the focus goes to what follows the trigger (which closes it, below), and before its start back to
 * the trigger, as if the panel sat right after the trigger.
 */
function onKeydown (event: KeyboardEvent) {
    const panel = ov.value?.container;
    const trigger = ctx.trigger.value;
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey || !panel || !trigger) return;
    const inside = tabbables(panel);
    const active = document.activeElement;
    if (event.shiftKey) {
        if (active !== panel && active !== inside[0]) return;
        event.preventDefault();
        trigger.focus();
        return;
    }
    if (inside.length ? active !== inside.at(-1) : active !== panel) return;
    event.preventDefault();
    const next = tabbables(document.body).filter(
        el => !panel.contains(el) && !trigger.contains(el) && trigger.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    // The first that takes the focus (one that is not rendered does not).
    if (!next.some(el => {
        el.focus();
        return document.activeElement === el;
    })) ctx.setOpen(false);
}

// The focus anywhere but the panel and the trigger (Tab, a click on something focusable, a
// script) closes it, as reka's non-modal popover did.
useEventListener(document, "focusin", (event: FocusEvent) => {
    const panel = ov.value?.container;
    const target = event.target instanceof Node ? event.target : null;
    if (!ctx.open.value || !panel || !target) return;
    if (!panel.contains(target) && !ctx.trigger.value?.contains(target)) ctx.setOpen(false);
});

function onEnter (el: Element) {
    const p = ov.value;
    const panel = el as HTMLElement;
    const anchor = ctx.trigger.value;
    p?.unbindScrollListener();
    p?.unbindResizeListener();
    panel.style.top = "";
    panel.dataset["side"] = props.side;
    panel.dataset["align"] = props.align;
    if (anchor) floating.place(anchor, panel);
    focusFirst(panel);
}

// reka's classes; the motion is keyed on the `data-state` set here and the `data-side`
// `useFloating` writes.
const pt = computed(() => {
    const { class: _class, ...rest } = attrs;
    return {
        root: {
            ...rest,
            "id": ctx.contentId,
            "aria-modal": undefined,
            "tabindex": -1,
            "data-slot": "popover-content",
            "data-state": "open",
            "onKeydown": [onKeydown, rest["onKeydown"]].filter(Boolean),
            "class": cn(
                "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 w-72 max-w-(--floating-available-width) rounded-lg border p-4 shadow-md origin-(--floating-transform-origin) outline-hidden",
                props.class,
            ),
        },
        transition: {
            onEnter,
            onLeave: (el: Element) => el.setAttribute("data-state", "closed"),
        },
    };
});
</script>

<template>
  <OvPopover
    ref="ov"
    :pt="pt"
    unstyled
  >
    <template #container>
      <slot />
    </template>
  </OvPopover>
</template>
