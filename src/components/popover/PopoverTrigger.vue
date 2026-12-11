<script setup lang="ts">
import type { Component } from "vue";
import { unrefElement } from "@vueuse/core";
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { Slot } from "../../lib/slot";
import { usePopover } from "./context";

const props = withDefaults(defineProps<{ as?: string | Component; asChild?: boolean }>(), { as: "button" });

const ctx = usePopover("PopoverTrigger");
const el = useTemplateRef<unknown>("el");
onMounted(() => (ctx.trigger.value = (unrefElement(el.value as never) as HTMLElement | null | undefined) ?? null));
onBeforeUnmount(() => (ctx.trigger.value = null));

const bind = computed(() => ({
    "data-slot": "popover-trigger",
    "type": props.as === "button" && !props.asChild ? "button" : undefined,
    "aria-haspopup": "dialog",
    "aria-expanded": ctx.open.value,
    "aria-controls": ctx.open.value ? ctx.contentId : undefined,
    "data-state": ctx.open.value ? "open" : "closed",
    "onClick": () => ctx.setOpen(!ctx.open.value),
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
