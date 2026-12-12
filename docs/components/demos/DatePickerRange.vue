<script setup lang="ts">
import { computed, ref } from "vue";

import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";

const period = ref<DatePickerValue>([new Date(2026, 11, 1), new Date(2026, 11, 11)]);
const days = computed(() => {
    const [start, end] = Array.isArray(period.value) ? period.value : [];
    return start && end ? Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1 : 0;
});
</script>

<template>
  <div class="flex max-w-xs flex-col gap-2">
    <Label for="date-period">Tickets opened</Label>
    <DatePicker
      id="date-period"
      v-model="period"
      date-format="dd/mm/yy"
      :manual-input="false"
      placeholder="Any time"
      selection-mode="range"
      show-button-bar
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ days ? `${days} days.` : "Pick the first day, then the last." }}
    </p>
  </div>
</template>
