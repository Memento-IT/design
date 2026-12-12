<script setup lang="ts">
import { ref } from "vue";

import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";

// A backup restore point: one of the last thirty days.
const point = ref<DatePickerValue>(new Date(2026, 11, 9));
</script>

<template>
  <div class="flex flex-col gap-2">
    <DatePicker
      v-model="point"
      aria-label="Restore point"
      inline
      :max-date="new Date(2026, 11, 11)"
      :min-date="new Date(2026, 10, 11)"
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ point instanceof Date ? `Restore from ${point.toDateString()}.` : "Pick a day." }}
    </p>
  </div>
</template>
