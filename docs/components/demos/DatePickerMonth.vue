<script setup lang="ts">
import { ref } from "vue";

import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";

const month = ref<DatePickerValue>(new Date(2026, 10, 1));
const year = ref<DatePickerValue>(new Date(2026, 0, 1));
</script>

<template>
  <div class="grid max-w-lg gap-5 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="date-invoice-month">Invoice month</Label>
      <DatePicker
        id="date-invoice-month"
        v-model="month"
        date-format="MM yy"
        :manual-input="false"
        :max-date="new Date(2026, 11, 31)"
        view="month"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="date-audit-year">Audit year</Label>
      <DatePicker
        id="date-audit-year"
        v-model="year"
        date-format="yy"
        :manual-input="false"
        view="year"
      />
    </div>
  </div>
</template>
