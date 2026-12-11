<script setup lang="ts">
import type { Component } from "vue";
import DialogClose from "../dialog/DialogClose.vue";

defineProps<{ as?: string | Component; asChild?: boolean }>();
</script>

<template>
  <DialogClose
    :as="as"
    :as-child="asChild"
    data-slot="sheet-close"
  >
    <slot />
  </DialogClose>
</template>
