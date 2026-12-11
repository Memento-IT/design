<script setup lang="ts">
import type { Component } from "vue";
import DialogTrigger from "../dialog/DialogTrigger.vue";

const props = defineProps<{ as?: string | Component; asChild?: boolean }>();
</script>

<template>
  <DialogTrigger
    data-slot="alert-dialog-trigger"
    v-bind="props"
  >
    <slot />
  </DialogTrigger>
</template>
