<script setup lang="ts">
import type { Component } from "vue";
import { computed } from "vue";
import { Slot } from "../../lib/slot";
import { useDialog } from "./context";

const props = withDefaults(defineProps<{ as?: string | Component; asChild?: boolean }>(), { as: "button" });

const ctx = useDialog("DialogClose");
// While an alert's action is in flight (`busy`) it is out of use: the dialog waits for the action.
const bind = computed(() => ({
    "data-slot": "dialog-close",
    "type": props.as === "button" ? "button" : undefined,
    "aria-disabled": ctx.busy.value || undefined,
    "onClick": () => ctx.busy.value || ctx.setOpen(false),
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
