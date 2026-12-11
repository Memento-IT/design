<script setup lang="ts">
import type { Component } from "vue";
import { unrefElement } from "@vueuse/core";
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { Slot } from "../../lib/slot";
import { useTooltip } from "./context";

const props = withDefaults(defineProps<{ as?: string | Component; asChild?: boolean }>(), { as: "button" });

const ctx = useTooltip("TooltipTrigger");
const el = useTemplateRef<unknown>("el");
onMounted(() => (ctx.trigger.value = (unrefElement(el.value as never) as HTMLElement | null | undefined) ?? null));
onBeforeUnmount(() => (ctx.trigger.value = null));

// As reka's: a mouse or pen opens it (a touch never does), keyboard focus opens it at once, and a
// press closes it (the focus a press gives does not reopen it). No `data-state` on the trigger: as
// `as-child` it would replace the child's own (the theme toggle's on/off).
let pointerDown = false;
let moved = false;
const bind = computed(() => ({
    "data-slot": "tooltip-trigger",
    "type": props.as === "button" && !props.asChild ? "button" : undefined,
    "aria-describedby": ctx.open.value ? ctx.contentId : undefined,
    "onPointermove": (event: PointerEvent) => {
        if (event.pointerType === "touch" || moved) return;
        moved = true;
        ctx.onTriggerEnter();
    },
    "onPointerleave": (event: PointerEvent) => {
        moved = false;
        ctx.onTriggerLeave(event);
    },
    "onPointerdown": () => {
        ctx.onClose();
        pointerDown = true;
        document.addEventListener("pointerup", () => (pointerDown = false), { once: true });
    },
    "onFocus": () => {
        if (!pointerDown) ctx.onOpen();
    },
    "onBlur": () => ctx.onClose(),
    "onClick": () => ctx.onClose(),
}));
</script>

<template>
  <Slot
    v-if="asChild"
    ref="el"
    v-bind="bind"
  >
    <slot />
  </Slot>
  <component
    :is="as"
    v-else
    ref="el"
    v-bind="bind"
  >
    <slot />
  </component>
</template>
