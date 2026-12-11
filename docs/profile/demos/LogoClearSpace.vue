<script setup lang="ts">
import horizontalBlue from "@memento/ui/logo/mementoit-horizontal-blue.svg";
</script>

<template>
  <div class="light flex justify-center rounded-lg bg-background py-6">
    <!-- The dashed box is the clear space: a quarter of the logo's height on every side. -->
    <div class="rounded-sm border border-dashed border-primary p-3">
      <img
        alt="Memento IT logo with its clear space marked around it"
        class="block h-12 w-auto"
        :src="horizontalBlue"
      >
    </div>
  </div>
</template>
