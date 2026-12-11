<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { buttonVariants } from "../button";
import DialogClose from "../dialog/DialogClose.vue";

const props = defineProps<{ as?: string | Component; asChild?: boolean; class?: HTMLAttributes["class"] }>();
</script>

<template>
  <DialogClose
    :as="as"
    :as-child="asChild"
    :class="cn(buttonVariants(), props.class)"
    data-slot="alert-dialog-action"
  >
    <slot />
  </DialogClose>
</template>
