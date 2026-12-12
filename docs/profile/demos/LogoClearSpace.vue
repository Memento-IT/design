<script setup lang="ts">
import horizontalBlue from "@memento/ui/logo/mementoit-horizontal-blue.svg";
</script>

<template>
  <div class="light flex justify-center rounded-lg bg-background py-6">
    <!-- The dashed box is the clear space: 0.45 of the logo's height (half the mark's width) on
         every side, as the logo pack's framed files have it. h-12 is 48px, so 21.6px: p-5.5 (22px). -->
    <div class="rounded-sm border border-dashed border-primary p-5.5">
      <img
        alt="Memento IT logo with its clear space marked around it"
        class="block h-12 w-auto"
        :src="horizontalBlue"
      >
    </div>
  </div>
</template>
