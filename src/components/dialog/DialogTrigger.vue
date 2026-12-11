<script setup lang="ts">
import type { Component } from "vue";
import { computed } from "vue";
import { Slot } from "../../lib/slot";
import { useDialog } from "./context";

const props = withDefaults(defineProps<{ as?: string | Component; asChild?: boolean }>(), { as: "button" });

const ctx = useDialog("DialogTrigger");
const bind = computed(() => ({
    "data-slot": "dialog-trigger",
    "type": props.as === "button" ? "button" : undefined,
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
    v-bind="bind"
  >
    <slot />
  </Slot>
  <component
    :is="as"
    v-else
    v-bind="bind"
  >
    <slot />
  </component>
</template>
