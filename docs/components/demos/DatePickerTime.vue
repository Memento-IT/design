<script setup lang="ts">
import { ref } from "vue";

import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";

const start = ref<DatePickerValue>(new Date(2026, 11, 12, 22, 0));
const end = ref<DatePickerValue>(new Date(2026, 11, 12, 23, 30));
</script>

<template>
  <fieldset class="m-0 flex max-w-xs flex-col gap-2 border-0 p-0">
    <legend class="mb-2 p-0 text-sm font-medium">
      Maintenance window, srv-fjord-01
    </legend>
    <div class="grid grid-cols-2 gap-3">
      <div class="flex flex-col gap-2">
        <Label for="time-start">Starts</Label>
        <DatePicker
          id="time-start"
          v-model="start"
          hour-format="24"
          placeholder="--:--"
          :step-minute="15"
          time-only
        />
      </div>
      <div class="flex flex-col gap-2">
        <Label for="time-end">Ends</Label>
        <DatePicker
          id="time-end"
          v-model="end"
          hour-format="24"
          placeholder="--:--"
          :step-minute="15"
          time-only
        />
      </div>
    </div>
  </fieldset>
</template>
