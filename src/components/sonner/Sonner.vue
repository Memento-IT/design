<script lang="ts" setup>
import type { ToasterProps, ToastT } from "vue-sonner";
import { useDocumentVisibility, useEventListener, useMutationObserver } from "@vueuse/core";
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, useAttrs, useTemplateRef, watch, watchEffect } from "vue";
import { cn } from "../../lib/utils";
import { useLocaleWord } from "../../lib/locale";
import { Toaster as Sonner, useVueSonner } from "vue-sonner";
import { announce, announced } from "./announce";
import { NOTIFY_DURATION, NOTIFY_LIMIT, notifyWords } from "./notify";
import "vue-sonner/style.css";

defineOptions({ inheritAttrs: false });

const props = defineProps<ToasterProps & {
    /** The Undo button's word on `notify`'s toasts; by default the app's locale (`memento.undo`), else "Undo". */
    undoLabel?: string
    /** The ✕'s name; by default the app's locale (`aria.close`), else "Close". */
    closeLabel?: string
}>();
const attrs = useAttrs();

// Sonner's own theme defaults to light and never follows the page: its close button then took
// light colours on a dark toast (a near-black X on the dark popover). Follow `.dark` on <html>,
// which lib/theme.ts sets from the Light / Dark / System toggle.
const isDark = () => document.documentElement.classList.contains("dark");
const dark = ref(isDark());
useMutationObserver(document.documentElement, () => (dark.value = isDark()), { attributes: true, attributeFilter: ["class"] });

// The kit's words, for toasts raised outside a component (`notify`).
const undoWord = useLocaleWord(() => props.undoLabel, "memento.undo", "Undo");
const closeWord = useLocaleWord(() => props.closeLabel, "aria.close", "Close");
watchEffect(() => (notifyWords.undo = undoWord.value));

const sonnerProps = computed(() => {
    const { undoLabel: _undo, closeLabel: _close, ...rest } = props;
    return {
        ...rest,
        // `notify`'s rules: four at once, 5 s for one that leaves by itself.
        visibleToasts: props.visibleToasts ?? NOTIFY_LIMIT,
        duration: props.duration ?? NOTIFY_DURATION,
        toastOptions: { closeButtonAriaLabel: closeWord.value, ...props.toastOptions },
    };
});

// Every toast is read out from the two regions below (`announce`), errors assertively: vue-sonner's
// own list is one polite region for all of them, which cannot raise its voice for an error, and
// does not read again a toast refreshed with the same words. A toast raised again is a new object
// in vue-sonner's list, so it is read again.
const { activeToasts } = useVueSonner();
const read = new WeakSet<object>();
watch(activeToasts, list => {
    for (const t of list as ToastT[]) {
        if (read.has(t)) continue;
        read.add(t);
        const text = [t.title, t.description].filter((part): part is string => typeof part === "string" && part !== "").join(" ");
        if (text) announce(text, t.type === "error" ? "assertive" : "polite");
    }
});

// ...so vue-sonner's region is turned off (once: Vue leaves an attribute alone while its value in
// the template does not change), or each toast would be read twice.
const sonner = useTemplateRef<{ $el?: Node }>("sonner");
onMounted(() => {
    let node: Node | null | undefined = sonner.value?.$el;
    while (node && node.nodeName !== "SECTION") node = node.nextSibling;
    (node as Element | null | undefined)?.setAttribute("aria-live", "off");
});

// vue-sonner stops the clock while the pointer is over the stack, not while the focus is in it: a
// keyboard reader who reached the Undo (Alt+T, then Tab) could see it leave under them. The focus
// in the stack is told to it as the pointer would be (it opens the stack, too).
const LIST = "[data-sonner-toaster]";
const held = new Set<Element>();
const hovered = (list: Element) => {
    try {
        return list.matches(":hover");
    } catch {
        return false;
    }
};
function release (list: Element) {
    held.delete(list);
    if (!hovered(list)) list.dispatchEvent(new MouseEvent("mouseleave"));
}
useEventListener(document, "focusin", (event: FocusEvent) => {
    const list = (event.target as Element | null)?.closest?.(LIST);
    if (!list) return;
    held.add(list);
    list.dispatchEvent(new MouseEvent("mouseenter"));
});
useEventListener(document, "focusout", (event: FocusEvent) => {
    const list = (event.target as Element | null)?.closest?.(LIST);
    if (!list || list.contains(event.relatedTarget as Node | null)) return;
    release(list);
});
// A toast closed from the keyboard takes the focus with it, without a focusout.
watch(() => activeToasts.value.length, () => void nextTick(() => {
    for (const list of held) if (!list.isConnected || !list.contains(document.activeElement)) release(list);
}));

// An Undo's countdown bar stops with vue-sonner's clock: in a hidden tab as well.
const visibility = useDocumentVisibility();
</script>

<template>
  <Sonner
    v-bind="{ ...sonnerProps, ...attrs }"
    ref="sonner"
    :class="cn('toaster group', props.class)"
    data-keep-motion
    :data-paused="visibility === 'hidden' ? '' : undefined"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
    :theme="props.theme ?? (dark ? 'dark' : 'light')"
  >
    <template #success-icon>
      <CircleCheckIcon class="size-4" />
    </template>
    <template #info-icon>
      <InfoIcon class="size-4" />
    </template>
    <template #warning-icon>
      <TriangleAlertIcon class="size-4" />
    </template>
    <template #error-icon>
      <OctagonXIcon class="size-4" />
    </template>
    <template #loading-icon>
      <div>
        <Loader2Icon class="size-4 animate-spin" />
      </div>
    </template>
    <template #close-icon>
      <XIcon class="size-4" />
    </template>
  </Sonner>
  <div
    aria-atomic="true"
    aria-live="polite"
    class="sr-only"
    data-slot="toaster-polite"
    role="status"
  >
    {{ announced.polite }}
  </div>
  <div
    aria-atomic="true"
    aria-live="assertive"
    class="sr-only"
    data-slot="toaster-assertive"
    role="alert"
  >
    {{ announced.assertive }}
  </div>
</template>

<style>
/*
 * The kit's font and the toast layer of the stacking scale, not vue-sonner's system font and its
 * z-index of a billion. The icons follow the colour rule: red is broken, orange waits on you, blue
 * is the product at work; done is grey, like everything that is fine.
 */
[data-sonner-toaster][data-sonner-theme] {
  font-family: var(--font-sans);
  z-index: var(--z-toast);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast] [data-icon] {
  color: var(--muted-foreground);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-type="error"] [data-icon] {
  color: var(--destructive-foreground);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-type="warning"] [data-icon] {
  color: var(--warning-foreground);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-type="info"] [data-icon],
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-type="loading"] [data-icon] {
  color: var(--info-foreground);
}

/*
 * The close button as the design system's ghost icon button, inside the toast's top-right corner,
 * instead of Sonner's bordered circle hanging off the top-left one. The selectors outrank
 * vue-sonner's own (theme and hover rules included), whatever order the two sheets load in.
 */
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"]:has([data-close-button]) {
  padding-right: 2.75rem;
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button] {
  left: auto;
  right: 0.625rem;
  top: 0.625rem;
  bottom: auto;
  transform: none;
  width: 1.5rem;
  height: 1.5rem;
  border: 0;
  border-radius: calc(var(--radius) - 4px);
  background: transparent;
  color: var(--muted-foreground);
}
/* A finger's 44px around the 24px button, and around the action button. */
@media (pointer: coarse) {
  [data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button]::after,
  [data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-button]::after {
    content: "";
    position: absolute;
    inset: -0.625rem;
  }
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button]:hover {
  background: var(--accent);
  color: var(--accent-foreground);
}

/*
 * The action button (Undo, Try again): at least 24px tall (WCAG 2.5.8; vue-sonner's 24px came out
 * 23 with its box), the kit's control radius. Both buttons take the kit's focus ring.
 */
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-button] {
  position: relative;
  min-height: 1.5rem;
  height: auto;
  border-radius: calc(var(--radius) - 2px);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button]:focus-visible,
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-button]:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
  box-shadow: none;
}

/*
 * A toast with an Undo (`notify`'s `undo`) counts its time down in a bar along its bottom edge,
 * stopped while vue-sonner's clock is (the pointer or the focus on the stack, a hidden tab).
 * A background, not a pseudo-element: vue-sonner's own bridge the gap between open toasts with
 * them. It moves under reduced motion too (the Toaster is `data-keep-motion`, and the `!important`
 * outranks vue-sonner's reduced-motion rule): the bar is the time left, not decoration.
 */
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"].toast-undo {
  background-image: linear-gradient(var(--muted-foreground), var(--muted-foreground));
  background-repeat: no-repeat;
  background-position: left bottom;
  background-size: 100% 3px;
  animation: countdown-width var(--toast-duration, 10s) linear forwards !important;
}
[data-sonner-toaster]:hover [data-sonner-toast][data-styled="true"].toast-undo,
[data-sonner-toaster]:focus-within [data-sonner-toast][data-styled="true"].toast-undo,
[data-sonner-toaster][data-paused] [data-sonner-toast][data-styled="true"].toast-undo {
  animation-play-state: paused !important;
}
@keyframes countdown-width {
  to {
    background-size: 0% 3px;
  }
}
</style>
