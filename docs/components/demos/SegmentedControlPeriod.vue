<script setup lang="ts">
import { computed, ref } from "vue";

import { SegmentedControl, type SegmentedOption } from "@memento/ui/segmented-control";

type Period = "week" | "month" | "year";
const period = ref<Period>("month");
const PERIODS: SegmentedOption<Period>[] = [
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "year", label: "Year" }
];
const BACKUPS: Record<Period, number> = { week: 84, month: 362, year: 4410 };
const count = computed(() => BACKUPS[period.value]);
</script>

<template>
  <div class="flex flex-col items-start gap-3">
    <SegmentedControl
      v-model="period"
      aria-label="Period"
      :options="PERIODS"
    />
    <p class="m-0 text-sm">
      <span class="text-2xl font-semibold tabular-nums">{{ count.toLocaleString("en-GB") }}</span>
      <span class="text-muted-foreground"> backups this {{ period }}</span>
    </p>
  </div>
</template>
