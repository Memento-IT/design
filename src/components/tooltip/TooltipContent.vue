<script setup lang="ts">
// The tooltip itself: our own panel, teleported to the body and placed by `useFloating`, with reka's
// look (the arrow included). OpenVue's `v-tooltip` only shows a string, and its Popover is a
// click-toggled dialog that takes the focus: neither fits a hover/focus label with rich content.
import type { HTMLAttributes } from "vue";
import { useEventListener } from "@vueuse/core";
import { computed, useTemplateRef, watch } from "vue";
import { cn } from "../../lib/utils";
import { useFloating, type Align, type Side } from "../../lib/floating";
import { useTooltip } from "./context";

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
    side: "top",
    align: "center",
    sideOffset: 4,
    alignOffset: 0,
    collisionPadding: 0,
});

const ctx = useTooltip("TooltipContent");
const panel = useTemplateRef<HTMLElement>("panel");
const arrow = useTemplateRef<HTMLElement>("arrow");

// The arrow's box (`size-2.5`) is added to the gap, as reka measured it.
const ARROW = 10;
const floating = useFloating(() => ({
    side: props.side,
    align: props.align,
    sideOffset: props.sideOffset + ARROW,
    alignOffset: props.alignOffset,
    collisionPadding: props.collisionPadding,
    arrow: arrow.value,
}));

watch(panel, el => {
    ctx.content.value = el ?? null;
    const anchor = ctx.trigger.value;
    if (!el || !anchor) return;
    el.dataset["side"] = props.side;
    el.dataset["align"] = props.align;
    floating.place(anchor, el);
}, { flush: "post" });

// The leaving panel is no longer patched: its `data-state` is set here, so the exit animation
// runs and the transition waits for it.
function onBeforeLeave (el: Element) {
    el.setAttribute("data-state", "closed");
}
function onAfterLeave () {
    if (!ctx.open.value) floating.release();
}

// Escape closes it, marked handled (capture phase) so the sheet or dialog under it stays open,
// as reka's layers did; and so does scrolling what holds the trigger.
useEventListener(document, "keydown", (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !ctx.open.value) return;
    event.preventDefault();
    ctx.onClose();
}, { capture: true });
useEventListener(window, "scroll", (event: Event) => {
    const trigger = ctx.trigger.value;
    if (ctx.open.value && trigger && event.target instanceof Node && event.target.contains(trigger)) ctx.onClose();
}, { capture: true, passive: true });

// reka's arrow wrapper, per side: under the panel and pointing at the trigger.
const arrowClass = [
    "absolute",
    "group-data-[side=top]/tooltip:bottom-0 group-data-[side=top]/tooltip:[transform:translateY(100%)]",
    "group-data-[side=right]/tooltip:left-0 group-data-[side=right]/tooltip:origin-[0_0] group-data-[side=right]/tooltip:[transform:translateY(50%)_rotate(90deg)_translateX(-50%)]",
    "group-data-[side=bottom]/tooltip:top-0 group-data-[side=bottom]/tooltip:origin-[center_0] group-data-[side=bottom]/tooltip:[transform:rotate(180deg)]",
    "group-data-[side=left]/tooltip:right-0 group-data-[side=left]/tooltip:origin-[100%_0] group-data-[side=left]/tooltip:[transform:translateY(50%)_rotate(-90deg)_translateX(50%)]",
];
const contentClass = computed(() => cn(
    "bg-foreground text-background animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-(--z-tooltip) w-fit rounded-md px-3 py-1.5 text-xs text-balance",
    "group/tooltip",
    props.class,
));
</script>

<template>
  <Teleport to="body">
    <Transition
      @after-leave="onAfterLeave"
      @before-leave="onBeforeLeave"
    >
      <div
        v-if="ctx.open.value"
        v-bind="$attrs"
        :id="ctx.contentId"
        ref="panel"
        :class="contentClass"
        data-slot="tooltip-content"
        :data-state="ctx.state.value"
        role="tooltip"
        style="min-width: max-content"
        @pointerleave="ctx.onContentLeave"
      >
        <slot />
        <span
          ref="arrow"
          aria-hidden="true"
          :class="arrowClass"
        >
          <svg
            class="bg-foreground fill-foreground z-(--z-tooltip) size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-xs"
            height="5"
            preserveAspectRatio="none"
            style="display: block"
            viewBox="0 0 30 10"
            width="10"
          ><polygon points="0,0 30,0 15,10" /></svg>
        </span>
      </div>
    </Transition>
  </Teleport>
</template>
