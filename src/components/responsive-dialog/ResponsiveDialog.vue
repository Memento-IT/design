<script setup lang="ts">
// One surface for a short task, the same API on every screen (lifted from TIM's SheetOrDialog): a
// phone's bottom sheet below `breakpoint`, a centred dialog above it (or a sheet from the side,
// `desktop="sheet"`). Both are the kit's own: one `Dialog` root holding a `SheetContent` or a
// `DialogContent`, so the motion, the backdrop, the focus, the drag to dismiss and the stacking are
// theirs.
//
// The root is controlled here (`:open`): every way out the reader has (the ✕, Escape, the
// backdrop, the drag down, the phone's back button through `handleBackButton`) only asks to close
// (`update:open`), so routing that one request through `beforeClose` guards them all. A refusal
// keeps the panel; a drag springs back (../sheet/drag.ts checks on the next tick). When the app
// sets `open` itself, nothing is asked: it is the app's decision.
//
// Inside, a small stack (`useResponsiveDialog().push`) slides a panel in from the right over the
// content (a picker, a step) instead of opening a dialog from a dialog: one surface, one size, one
// way out. The header gets a back button; the footer waits for the content. The content stays
// mounted under the panel (`v-show`), so what was typed in it survives the trip.
//
// The desktop's surface takes one width from a scale (`size`), never a length: creating and editing
// one thing then share it. A panel that must be answered (`dismissable` false) has no ✕, and
// Escape, the backdrop and a drag down do nothing; the phone's back button is still taken, so the
// app does not go back under it. Only the app's own `close` or `open` ends it.
import type { HTMLAttributes } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { ArrowLeft, X } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, provide, shallowRef, useTemplateRef, watch } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { buttonVariants } from "../button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "../dialog";
import { SheetContent, SheetDescription, SheetTitle } from "../sheet";
import { backTargets, RESPONSIVE_DIALOG_KEY, type ResponsiveDialogApi, type ResponsiveDialogFrame, type ResponsiveDialogSize, type ResponsiveDialogVariant } from "./context";

const props = withDefaults(defineProps<{
    /** What the task is: the panel's name and its heading. */
    title: string
    /** One line under the title. */
    description?: string
    /** From `breakpoint` up: a centred dialog (default) or a sheet from the side. */
    desktop?: "dialog" | "sheet"
    /** The side of the desktop sheet. */
    side?: "right" | "left"
    /** The width (px) from which it is the desktop's surface; below it, the phone's sheet. Default 768 (`md`). */
    breakpoint?: number
    /**
     * Asked before the reader closes it, whichever way (the ✕, Escape, the backdrop, a drag down,
     * the phone's back button): false (or a promise of false) keeps it open. For unsaved edits.
     */
    beforeClose?: () => boolean | Promise<boolean>
    /**
     * The desktop surface's width, the dialog's or the side sheet's, up to the window's (the phone's
     * sheet is always the screen's width): `sm` 26rem (a short form, filters, a confirmation, a
     * picker), `md` 32rem (a working panel), `lg` 42rem (columns, a long editor), `xl` 56rem (a
     * document beside its form).
     */
    size?: ResponsiveDialogSize
    /**
     * Whether the reader may close it themselves. False: no ✕, Escape, the backdrop and a drag down
     * do nothing (the phone's handle is hidden), and the phone's back button is taken without
     * closing. The footer's `close` and `v-model:open` still close it.
     */
    dismissable?: boolean
    /**
     * Where the focus goes when it closes, instead of what had it when it opened: the opener is
     * gone (a row deleted from the panel) or unknown. Only when the focus has nowhere better to be
     * (still in the panel, or nowhere); nothing returned: what opened it, as without.
     */
    returnFocus?: () => HTMLElement | null | undefined
    /** The ✕'s name; by default the app's OpenVue locale (`aria.close`), else "Close". */
    closeLabel?: string
    /** The back button's name, over a pushed panel; by default `memento.back`, else "Back". */
    backLabel?: string
    /** The panel. */
    class?: HTMLAttributes["class"]
    /** The scrolling body. */
    contentClass?: HTMLAttributes["class"]
}>(), {
    description: undefined,
    desktop: "dialog",
    side: "right",
    breakpoint: 768,
    size: "md",
    dismissable: true,
    beforeClose: undefined,
    returnFocus: undefined,
    closeLabel: undefined,
    backLabel: undefined,
    class: undefined,
    contentClass: undefined,
});

const open = defineModel<boolean>("open", { default: false });

defineSlots<{
    /** The body, which scrolls. */
    default?: (props: { close: () => Promise<boolean> }) => unknown
    /** The actions, at the bottom, which stay; the primary one last. */
    footer?: (props: { close: () => Promise<boolean> }) => unknown
    /** In place of the title and the description (the title still names the panel, unseen). */
    header?: (props: { close: () => Promise<boolean> }) => unknown
}>();

const closeText = useLocaleWord(() => props.closeLabel, "aria.close", "Close");
const backText = useLocaleWord(() => props.backLabel, "memento.back", "Back");

const wide = useMediaQuery(() => `(min-width: ${props.breakpoint}px)`);
const variant = computed<ResponsiveDialogVariant>(() => (!wide.value ? "sheet" : props.desktop === "sheet" ? "drawer" : "dialog"));
const isDialog = computed(() => variant.value === "dialog");

// ── Closing, through `beforeClose` ─────────────────────────────────────────────────────────────
// A synchronous answer closes in the same turn, as a plain sheet does (its drag then carries on
// down from the finger); a promise keeps the panel until it settles, and one question at a time.
let asking = false;

function requestClose (): Promise<boolean> {
    if (!open.value) return Promise.resolve(true);
    if (asking) return Promise.resolve(false);
    const answer = props.beforeClose ? props.beforeClose() : true;
    if (typeof answer === "boolean") {
        if (answer) open.value = false;
        return Promise.resolve(answer);
    }
    asking = true;
    return Promise.resolve(answer).then(
        ok => {
            asking = false;
            if (ok) open.value = false;
            return ok;
        },
        () => {
            asking = false;
            return false;
        },
    );
}

function onUpdateOpen (value: boolean) {
    if (value) open.value = true;
    else void requestClose();
}

// ── The panel stack ────────────────────────────────────────────────────────────────────────────
const frames = shallowRef<ResponsiveDialogFrame[]>([]);
const direction = shallowRef<"forward" | "back" | "none">("none");
const top = computed(() => frames.value.at(-1));
const depth = computed(() => frames.value.length);
let seq = 0;

const backButton = useTemplateRef<HTMLButtonElement>("backButton");
const frameEl = useTemplateRef<HTMLElement>("frameEl");
const rootEl = useTemplateRef<HTMLElement>("rootEl");
const bodyEl = useTemplateRef<HTMLElement>("bodyEl");
/** What had the focus under each pushed panel, to give it back on the way out. */
const focusUnder: (Element | null)[] = [];

const tabbable = (root: HTMLElement | null | undefined) =>
    root?.querySelector<HTMLElement>("button:not([disabled]), [href], input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])");

function push (frame: Omit<ResponsiveDialogFrame, "id"> & { id?: string }) {
    focusUnder.push(document.activeElement);
    direction.value = "forward";
    frames.value = [...frames.value, { ...frame, id: frame.id ?? `frame-${++seq}` }];
    // The new panel's first control (a picker's search), else the way back.
    void nextTick(() => (tabbable(frameEl.value) ?? backButton.value)?.focus({ preventScroll: true }));
}

function pop () {
    if (!frames.value.length) return;
    const back = focusUnder.pop();
    direction.value = "back";
    frames.value = frames.value.slice(0, -1);
    void nextTick(() => {
        const into = depth.value ? frameEl.value : rootEl.value;
        const target = back instanceof HTMLElement && back.isConnected && into?.contains(back) ? back : (backButton.value ?? tabbable(into));
        target?.focus({ preventScroll: true });
    });
}

function reset () {
    direction.value = "none";
    focusUnder.length = 0;
    frames.value = [];
}

// Fresh on every opening. Not on closing: the panel would change under the sheet as it leaves.
watch(open, value => value && reset());

const frameTransition = computed(() => {
    if (direction.value === "none") return { css: false };
    const forward = direction.value === "forward";
    return {
        enterActiveClass: "transition-[translate,opacity] duration-(--motion-base) ease-out",
        leaveActiveClass: "absolute inset-x-0 top-0 transition-[translate,opacity] duration-(--motion-fast) ease-out",
        enterFromClass: cn("opacity-0", forward ? "translate-x-4" : "-translate-x-4"),
        leaveToClass: cn("opacity-0", forward ? "-translate-x-4" : "translate-x-4"),
    };
});

const activeTitle = computed(() => top.value?.title ?? props.title);
const activeDescription = computed(() => (top.value ? top.value.description : props.description));

// ── The phone's back button ────────────────────────────────────────────────────────────────────
// One that may not be dismissed still takes the press, and stays: the app must not go back under it.
const backTarget = {
    back: () => {
        if (frames.value.length) pop();
        else if (props.dismissable) void requestClose();
    },
};
function release () {
    const i = backTargets.indexOf(backTarget);
    if (i >= 0) backTargets.splice(i, 1);
}
watch(open, value => {
    if (value) {
        if (!backTargets.includes(backTarget)) backTargets.push(backTarget);
    } else release();
}, { immediate: true });
onBeforeUnmount(release);

const api: ResponsiveDialogApi = { variant, close: requestClose, frames, push, pop, reset };
provide(RESPONSIVE_DIALOG_KEY, api);
defineExpose(api);

// A field that asks for the first focus (`autofocus`) gets it, rather than the header's first button.
function onOpenAutoFocus (event: Event) {
    const wanted = bodyEl.value?.querySelector<HTMLElement>("[autofocus]");
    if (!wanted) return;
    event.preventDefault();
    wanted.focus({ preventScroll: true });
}

// Closed: the focus goes to `returnFocus`'s element instead of the opener (the kit's is prevented),
// when it is still in the page, and only from where the focus would be lost: the leaving panel, any
// dialog, nowhere. Not away from what the closing action focused on purpose.
function onCloseAutoFocus (event: Event) {
    const target = props.returnFocus?.();
    if (!target) return;
    event.preventDefault();
    if (!target.isConnected) return;
    const now = document.activeElement;
    const lost = !now || now === document.body || !now.isConnected || !!now.closest("[role=dialog], [role=alertdialog]");
    if (lost) target.focus({ preventScroll: true });
}

// ── Drawing ────────────────────────────────────────────────────────────────────────────────────
const Surface = computed(() => (isDialog.value ? DialogContent : SheetContent));
// The desktop's width, on the scale (26, 32, 42, 56 rem), and never past the window less 1rem a side.
const widths: Record<ResponsiveDialogSize, string> = { sm: "w-104", md: "w-128", lg: "w-168", xl: "w-224" };
const width = computed(() => cn(widths[props.size], "max-w-[calc(100%-2rem)] sm:max-w-[calc(100%-2rem)]"));
// Not dismissable: the phone's grab handle goes, as nothing is dragged away.
const handle = computed(() => !props.dismissable && "[&>[data-slot=sheet-handle]]:hidden");
const surfaceProps = computed(() => (isDialog.value
    ? { showCloseButton: false, class: cn("flex max-h-[85dvh] flex-col gap-0 p-0", width.value, props.class) }
    : {
        side: variant.value === "sheet" ? "bottom" : props.side,
        hideClose: true,
        class: cn("gap-0", variant.value === "drawer" && width.value, handle.value, props.class),
    }));

const Title = computed(() => (isDialog.value ? DialogTitle : SheetTitle));
const Description = computed(() => (isDialog.value ? DialogDescription : SheetDescription));

/** The back button and the ✕: icon buttons in the header row, 44 px to hit under a mouse too. */
const headerButton = cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "-my-1 text-muted-foreground hover:text-foreground",
    "pointer-fine:after:absolute pointer-fine:after:-inset-1.5 pointer-fine:after:content-['']",
);
</script>

<template>
  <Dialog
    :open="open"
    @update:open="onUpdateOpen"
  >
    <component
      :is="Surface"
      v-bind="surfaceProps"
      :close-label="closeText"
      :data-size="size"
      :data-variant="variant"
      :dismissable="dismissable"
      @close-auto-focus="onCloseAutoFocus"
      @open-auto-focus="onOpenAutoFocus"
    >
      <div
        :class="cn('flex shrink-0 items-start gap-2', isDialog ? 'px-6 pt-6 pb-3' : 'p-4 pb-2')"
        :data-slot="isDialog ? 'dialog-header' : 'sheet-header'"
      >
        <template v-if="$slots.header">
          <div class="min-w-0 flex-1">
            <slot
              :close="requestClose"
              name="header"
            />
          </div>
          <component
            :is="Title"
            class="sr-only"
          >
            {{ title }}
          </component>
          <component
            :is="Description"
            v-if="description"
            class="sr-only"
          >
            {{ description }}
          </component>
        </template>
        <template v-else>
          <button
            v-if="depth"
            ref="backButton"
            :class="cn(headerButton, '-ml-2')"
            data-slot="responsive-dialog-back"
            type="button"
            @click="pop"
          >
            <ArrowLeft aria-hidden="true" />
            <span class="sr-only">{{ backText }}</span>
          </button>
          <div class="flex min-w-0 flex-1 flex-col gap-1.5">
            <component :is="Title">
              {{ activeTitle }}
            </component>
            <component
              :is="Description"
              v-if="activeDescription"
            >
              {{ activeDescription }}
            </component>
          </div>
        </template>
        <DialogClose
          v-if="dismissable"
          :class="cn(headerButton, '-mr-2')"
          data-slot="responsive-dialog-close"
        >
          <X aria-hidden="true" />
          <span class="sr-only">{{ closeText }}</span>
        </DialogClose>
      </div>

      <!-- pt-1 (taken off the header's bottom padding): the body is a scroll box, which clips at
           its edge, so a field at its top keeps its border and its 3 px focus ring. -->
      <div
        ref="bodyEl"
        :class="cn('min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pt-1', isDialog ? 'px-6 pb-6' : 'px-4 pb-4', contentClass)"
        data-slot="responsive-dialog-body"
      >
        <div class="relative">
          <Transition v-bind="frameTransition">
            <div
              v-show="!depth"
              ref="rootEl"
              data-slot="responsive-dialog-root"
            >
              <slot :close="requestClose" />
            </div>
          </Transition>
          <Transition v-bind="frameTransition">
            <div
              v-if="top"
              :key="top.id"
              ref="frameEl"
              data-slot="responsive-dialog-frame"
            >
              <component
                :is="top.component"
                v-bind="top.props"
              />
            </div>
          </Transition>
        </div>
      </div>

      <!-- v-show under a pushed panel, not v-if: OpenVue's focus trap watches the panel's own
           children, and one arriving while the focus is elsewhere (the panel just left) throws. -->
      <div
        v-if="$slots.footer"
        v-show="!depth"
        :class="cn('flex shrink-0 flex-col-reverse gap-2 border-t sm:flex-row sm:justify-end', isDialog ? 'px-6 py-4' : 'p-4')"
        data-slot="responsive-dialog-footer"
      >
        <slot
          :close="requestClose"
          name="footer"
        />
      </div>
    </component>
  </Dialog>
</template>
