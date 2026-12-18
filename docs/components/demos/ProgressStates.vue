<script setup lang="ts">
import { Progress } from "@memento/ui/progress";
</script>

<template>
  <div class="flex max-w-md flex-col gap-5 text-sm">
    <div class="flex flex-col gap-2">
      <span>Preparing the migration</span>
      <Progress label="Preparing the migration" />
    </div>
    <div class="flex flex-col gap-2">
      <span>Updating the laptops to Windows 11</span>
      <Progress
        label="Updating the laptops to Windows 11"
        :max="40"
        show-value
        size="sm"
        :value="32"
        value-text="32 of 40 laptops"
      />
    </div>
  </div>
</template>
