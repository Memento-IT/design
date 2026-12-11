<script setup lang="ts">
import type { Component } from "vue";
import DialogTrigger from "../dialog/DialogTrigger.vue";

defineProps<{ as?: string | Component; asChild?: boolean }>();
</script>

<template>
  <DialogTrigger
    :as="as"
    :as-child="asChild"
    data-slot="sheet-trigger"
  >
    <slot />
  </DialogTrigger>
</template>
