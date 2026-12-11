<script setup lang="ts">
import { ref } from "vue";

import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";

const renewal = ref<DatePickerValue>(new Date(2027, 0, 15));
</script>

<template>
  <div class="flex max-w-xs flex-col gap-2">
    <Label for="date-renewal">Licence renewal</Label>
    <DatePicker
      id="date-renewal"
      v-model="renewal"
      date-format="dd/mm/yy"
      placeholder="dd/mm/yyyy"
      show-button-bar
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ renewal instanceof Date ? `Renews on ${renewal.toDateString()}.` : "No renewal date." }}
    </p>
  </div>
</template>
