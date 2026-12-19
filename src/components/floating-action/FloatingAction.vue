<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, onBeforeUnmount, onMounted, shallowRef } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { Plus } from "lucide-vue-next";
import { Button } from "../button";
import { cn } from "../../lib/utils";
import { foldOnScroll, opensKeyboard } from "./fold";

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
const folded = shallowRef(false);
const tops = new WeakMap<object, number>();
function onScroll (event: Event): void {
    const target = event.target === document ? document.scrollingElement : event.target;
    if (!(target instanceof Element)) return;
    const top = target.scrollTop;
    const previous = tops.get(target) ?? 0;
    tops.set(target, top);
    if (top === previous) return;
    folded.value = foldOnScroll(top, previous, folded.value);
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

const classes = computed(() => cn(
    "fixed right-[calc(1rem+env(safe-area-inset-right))] z-(--z-tabbar) h-14 pointer-coarse:h-14 rounded-full text-base font-semibold shadow-lg",
    "transition-[padding,gap,transform,box-shadow] duration-(--motion-base) ease-out motion-reduce:transition-none",
    props.tabBar ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)]" : "bottom-[calc(env(safe-area-inset-bottom)+1rem)]",
    folded.value ? "w-14 gap-0 px-0 pointer-coarse:px-0" : "gap-2 px-5 pointer-coarse:px-5",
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
            class="overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-(--motion-base) ease-out motion-reduce:transition-none"
            :class="folded ? 'max-w-0 opacity-0' : 'max-w-64 opacity-100'"
          >{{ label }}</span>
        </Button>
      </Transition>
    </Teleport>
  </template>
</template>
