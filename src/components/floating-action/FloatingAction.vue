<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { Plus } from "lucide-vue-next";
import { Button } from "../button";
import { cn } from "../../lib/utils";
import { foldOnScroll, opensKeyboard, scrollRun, type ScrollRun } from "./fold";

/**
 * A list page's one «add» action on a phone, floating above the `TabBar` at the thumb, with its
 * word: «New ticket», «New project». Only for that action: a record's or a form's actions go in its
 * footer, and a page has one thing floating at its foot.
 *
 * Below `breakpoint` only (768 px, the TabBar's `md`; pass the app shell's own when it keeps its
 * phone chrome wider); above it, nothing is drawn and the page header holds the action. Place it
 * last in the page's scrolling content: it keeps its own height there, so the last row scrolls
 * clear of it, and it draws itself in `<body>`, fixed, above the tab bar.
 *
 * While the page scrolls down it folds to its icon, so it covers less of the rows under it; it
 * opens again when the reader scrolls back up or reaches the top. It hides while a text field has
 * the focus (the keyboard is up). The word stays its accessible name, folded or not.
 */
const props = withDefaults(defineProps<{
    /** The action's word, «New project»: shown, and its name for a screen reader. */
    label: string
    /** The width from which it is not drawn (px). `false`: at every width. */
    breakpoint?: number | false
    /** Clears a `TabBar` (56 px); `false` for a phone page without one. */
    tabBar?: boolean
    /** Drawn in `<body>`; `false` keeps it where it is (a frame that places it, as the site's demo). */
    teleport?: boolean
    loading?: boolean
    disabled?: boolean
    class?: HTMLAttributes["class"]
}>(), {
    breakpoint: 768,
    tabBar: true,
    teleport: true,
    loading: false,
    disabled: false,
    class: undefined,
});

defineEmits<{ click: [event: MouseEvent] }>();
defineSlots<{
    /** The icon, a plus by default; decorative, the label names the action. */
    icon?: () => unknown
}>();

const narrow = useMediaQuery(computed(() => (props.breakpoint === false ? "all" : `(max-width: ${props.breakpoint - 0.02}px)`)));
const shown = computed(() => props.breakpoint === false || narrow.value);

// Folded while scrolling down. A page scrolls either the window or one of its own boxes (a view
// that owns its scrolling), so the scroll is heard on the document, in the capture phase, from
// whichever box moved; a sideways scroll (a row of chips) does not move `scrollTop` and is ignored.
// Each box keeps its run (`scrollRun`): the fold follows a run of some length in one direction,
// never a single event.
const folded = shallowRef(false);
const runs = new WeakMap<object, ScrollRun>();
function onScroll (event: Event): void {
    const target = event.target === document ? document.scrollingElement : event.target;
    if (!(target instanceof Element)) return;
    const previous = runs.get(target) ?? { top: 0, start: 0 };
    const run = scrollRun(previous, target.scrollTop, target.scrollHeight - target.clientHeight || undefined);
    runs.set(target, run);
    if (run.top === previous.top) return;
    folded.value = foldOnScroll(run.top, run.start, folded.value);
}

// Hidden while the keyboard is up: a text field has the focus.
const typing = shallowRef(false);
const onFocusIn = (event: FocusEvent) => { typing.value = opensKeyboard(event.target); };
const onFocusOut = (event: FocusEvent) => { typing.value = opensKeyboard(event.relatedTarget); };

onMounted(() => {
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    typing.value = opensKeyboard(document.activeElement);
});
onBeforeUnmount(() => {
    document.removeEventListener("scroll", onScroll, { capture: true });
    document.removeEventListener("focusin", onFocusIn);
    document.removeEventListener("focusout", onFocusOut);
});

// Its width is never set: the padding is constant (18px either side of a 20px icon: a 56px circle
// folded), and the word sits in a grid column that eases between `0fr` and `1fr`, so the button
// grows and shrinks with the word itself. A width switched to `w-14` could not be eased (from
// `auto`), and a `max-width` easing toward a ceiling the word never reached spent half its time
// doing nothing and then jumped.
const classes = computed(() => cn(
    "fixed right-[calc(1rem+env(safe-area-inset-right))] z-(--z-tabbar) h-14 min-w-14 pointer-coarse:h-14 rounded-full text-base font-semibold shadow-lg",
    "gap-0 px-4.5 pointer-coarse:px-4.5",
    props.tabBar ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)]" : "bottom-[calc(env(safe-area-inset-bottom)+1rem)]",
    "[&_svg:not([class*='size-'])]:size-5",
    props.class,
));
</script>

<template>
  <template v-if="shown">
    <!-- Its height and the gap above the bar, at the end of the content. -->
    <div
      aria-hidden="true"
      class="h-18 shrink-0"
      data-slot="floating-action-spacer"
    />
    <Teleport
      :disabled="!teleport"
      to="body"
    >
      <Transition
        enter-active-class="transition-[opacity,transform] duration-(--motion-fast) ease-out motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition-[opacity,transform] duration-(--motion-fast) ease-in motion-reduce:transition-none"
        leave-to-class="translate-y-2 opacity-0"
      >
        <Button
          v-if="!typing"
          :class="classes"
          :data-folded="folded || undefined"
          data-slot="floating-action"
          :disabled="disabled"
          :loading="loading"
          size="lg"
          @click="$emit('click', $event)"
        >
          <slot name="icon">
            <Plus aria-hidden="true" />
          </slot>
          <span
            class="grid transition-[grid-template-columns,opacity] duration-(--motion-base) ease-drawer motion-reduce:transition-none"
            :class="folded ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-100'"
            data-slot="floating-action-label"
          ><span class="min-w-0 overflow-hidden"><span class="block whitespace-nowrap pl-2 pr-0.5">{{ label }}</span></span></span>
        </Button>
      </Transition>
    </Teleport>
  </template>
</template>
