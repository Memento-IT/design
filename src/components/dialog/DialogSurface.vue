<script setup lang="ts">
// The open dialog itself, on OpenVue's Dialog: its portal, mask, focus trap and focus return to
// what had it before. Escape, outside presses, the first and the last focus and the page's scroll
// lock are done here, the way reka did them (cancelable events, only the topmost dialog closes on
// Escape). Not exported: `DialogContent`, `DialogScrollContent`, `AlertDialogContent` and
// `SheetContent` are its faces.
import type { HTMLAttributes, StyleValue } from "vue";
import { computed, defineComponent, nextTick, onBeforeUnmount, onMounted, useAttrs, useTemplateRef, watch } from "vue";
import OvDialog from "openvue/dialog";
import { cn } from "../../lib/utils";
import { openDialogs as stack, useDialog } from "./context";
import { lockScroll, unlockScroll } from "./scroll-lock";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    role?: "dialog" | "alertdialog"
    /** `data-slot` of the panel and of the mask. */
    slotName: string
    overlaySlotName: string
    contentClass: HTMLAttributes["class"]
    overlayClass: HTMLAttributes["class"]
    /** A press outside closes it (not an alert dialog's). */
    dismissable?: boolean
    /** The mask scrolls and holds the panel (`DialogScrollContent`): a press on its scrollbar is not outside. */
    scroll?: boolean
}>(), { role: "dialog", dismissable: true, scroll: false });

const emit = defineEmits<{
    openAutoFocus: [event: Event]
    closeAutoFocus: [event: Event]
    escapeKeyDown: [event: KeyboardEvent]
    pointerDownOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
    interactOutside: [event: CustomEvent<{ originalEvent: PointerEvent }>]
}>();

const attrs = useAttrs();
// OpenVue's instance: its `target` is what it would focus when the panel leaves (cleared, see below).
const ov = useTemplateRef<{ target?: Element | null }>("ov");
const ctx = useDialog("DialogContent");

// Escape closes only the innermost open dialog, and is then marked handled (`preventDefault`): the
// app's own Escape on the window (a shortcut that stops something) checks `defaultPrevented` and
// stands back. A layer inside it that used the key (a menu, a list, a calendar) marked it first, so
// it is skipped here. While the dialog is busy (an alert's action in flight) it stays open.
const me = Symbol("dialog");
let active = false;
let returnTo: HTMLElement | null = null;

function onKeydown (event: KeyboardEvent) {
    if (event.key !== "Escape" || event.isComposing || event.defaultPrevented || stack.at(-1) !== me) return;
    emit("escapeKeyDown", event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (!ctx.busy.value) ctx.setOpen(false);
}

function activate () {
    if (active) return;
    active = true;
    if (ctx.modal.value) lockScroll();
    stack.push(me);
    document.addEventListener("keydown", onKeydown);
}

function deactivate () {
    if (!active) return;
    active = false;
    if (ctx.modal.value) unlockScroll();
    stack.splice(stack.indexOf(me), 1);
    document.removeEventListener("keydown", onKeydown);
}
onBeforeUnmount(deactivate);

/** Reka's first focus: the alert's cancel, else the first tabbable that is not a link, else the panel. */
function focusFirst (panel: HTMLElement) {
    const candidates = ctx.cancel.value && props.role === "alertdialog"
        ? [ctx.cancel.value]
        : [...panel.querySelectorAll<HTMLElement>("*")].filter(
            el => el.tabIndex >= 0 && el.tagName !== "A" && !el.hasAttribute("data-p-hidden-focusable")
          && !(el as HTMLInputElement).disabled && (el as HTMLInputElement).type !== "hidden",
        );
    for (const el of candidates) {
        el.focus({ preventScroll: true });
        if (document.activeElement === el) {
            if (el instanceof HTMLInputElement) el.select();
            return;
        }
    }
    panel.focus({ preventScroll: true });
}

// What had the focus when it opened, noted before anything renders.
watch(() => ctx.open.value, open => {
    if (open) {
        returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        return;
    }
    deactivate();
}, { flush: "sync", immediate: true });

// Closed: the focus goes back to what had it, as reka's did, unless `closeAutoFocus` is prevented
// (the caller places it: a sheet hands it to the row it showed). Only from the panel, or from
// nowhere: not away from what the closing action focused itself. After the render, so the panel
// is gone or leaving, with or without the transition (test-utils stubs it).
watch(() => ctx.open.value, (open, was) => {
    if (open || !was) return;
    const back = returnTo;
    returnTo = null;
    const event = new Event("dialog.closeAutoFocus", { cancelable: true });
    emit("closeAutoFocus", event);
    if (event.defaultPrevented) return;
    const now = document.activeElement;
    const panel = document.getElementById(ctx.contentId);
    const lost = !now || now === document.body || !now.isConnected || !!panel?.contains(now);
    if (back?.isConnected && lost) back.focus({ preventScroll: true });
}, { flush: "post" });

// Mounted with the panel's content, so it works with or without the transition (whose hooks
// test-utils stubs). The first focus waits a tick: OpenVue's own `enter` notes what had the focus first.
const PanelHook = defineComponent({
    emits: ["mounted"],
    setup (_, { emit: up }) {
        onMounted(() => up("mounted"));
        return () => null;
    },
});

function onPanelMounted () {
    const panel = document.getElementById(ctx.contentId);
    if (!panel || !ctx.open.value) return;
    activate();
    void nextTick(() => {
        if (!ctx.open.value || !panel.isConnected) return;
        const event = new Event("dialog.openAutoFocus", { cancelable: true });
        emit("openAutoFocus", event);
        if (!event.defaultPrevented) focusFirst(panel);
    });
}

// The leaving panel is no longer patched: its `data-state` is set here, so the classes' exit
// animation runs and Vue's transition waits for it.
function onBeforeLeave (el: Element) {
    deactivate();
    // OpenVue would focus what had the focus when it opened, unasked, as the panel starts to leave.
    if (ov.value) ov.value.target = null;
    el.setAttribute("data-state", "closed");
    el.parentElement?.setAttribute("data-state", "closed");
    // While it animates out it is no longer a dialog: hidden from assistive tech (and from role
    // queries, which would find two dialogs), and inert, so nothing in it takes focus or a click.
    for (const node of [el, el.parentElement]) {
        node?.setAttribute("aria-hidden", "true");
        node?.setAttribute("inert", "");
    }
}

function animationMs (el: Element): number {
    const style = getComputedStyle(el);
    if (!style.animationName || style.animationName === "none") return 0;
    return Math.max(0, ...style.animationDuration.split(",").map(d => (d.trim().endsWith("ms") ? parseFloat(d) : parseFloat(d) * 1000) || 0));
}

// `DialogScrollContent`'s panel does not animate, its mask does: the panel stays until the mask has faded.
function onLeaveWithMask (el: Element, done: () => void) {
    const mask = el.parentElement;
    const ms = mask ? animationMs(mask) : 0;
    if (!mask || ms === 0) return done();
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        mask.removeEventListener("animationend", onEnd);
        clearTimeout(timer);
        done();
    };
    const onEnd = (e: Event) => e.target === mask && finish();
    mask.addEventListener("animationend", onEnd);
    const timer = setTimeout(finish, ms + 50);
}

function onMaskPointerDown (event: PointerEvent) {
    const mask = event.currentTarget as HTMLElement;
    if (event.target !== mask) return;
    // A press on the scrolling mask's own scrollbar.
    if (props.scroll && (event.offsetX > mask.clientWidth || event.offsetY > mask.clientHeight)) return;
    const outside = new CustomEvent("dialog.pointerDownOutside", { cancelable: true, detail: { originalEvent: event } });
    emit("pointerDownOutside", outside);
    emit("interactOutside", outside);
    if (!outside.defaultPrevented && props.dismissable) ctx.setOpen(false);
}

// OpenVue's inline layout styles (a flex mask and panel) would override the classes' own `grid`.
const unsetMask = { display: "", justifyContent: "", alignItems: "" };
const unsetRoot = { display: "", flexDirection: "" };

const pt = computed(() => {
    const { class: _class, style, ...rest } = attrs;
    return {
        mask: {
            "class": ctx.modal.value ? cn(props.overlayClass, "data-[state=closed]:fill-mode-forwards") : undefined,
            "data-slot": props.overlaySlotName,
            "data-state": ctx.open.value ? "open" : "closed",
            // Under reduced motion it fades with the panel, in place (theme.css).
            "data-reduced-motion": "fade",
            "style": unsetMask,
            "onPointerdown": onMaskPointerDown,
        },
        root: {
            ...rest,
            "id": ctx.contentId,
            "role": props.role,
            "aria-labelledby": ctx.titleId,
            "aria-describedby": ctx.descriptionId,
            "tabindex": -1,
            "data-slot": props.slotName,
            "data-state": "open",
            "data-reduced-motion": "fade",
            // The focus trap's two sentinels are not grid items (OpenVue's `p-hidden-accessible` CSS is styled-mode only).
            "class": cn(props.contentClass, "[&>[data-p-hidden-focusable]]:sr-only"),
            "style": [unsetRoot, style as StyleValue],
        },
        transition: {
            onBeforeLeave,
            ...(props.scroll ? { onLeave: onLeaveWithMask } : {}),
        },
    };
});
</script>

<template>
  <OvDialog
    ref="ov"
    :auto-z-index="false"
    :closable="false"
    :close-on-escape="false"
    :dismissable-mask="false"
    :draggable="false"
    :modal="ctx.modal.value"
    :pt="pt"
    :show-header="false"
    unstyled
    :visible="ctx.open.value"
    @update:visible="ctx.setOpen"
  >
    <template #container>
      <PanelHook @mounted="onPanelMounted" />
      <slot />
    </template>
  </OvDialog>
</template>
