<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { NumberInput } from "@memento/ui/number-input";

const hours = ref<number | null>(1.5);
</script>

<template>
  <div class="flex max-w-xs flex-col gap-2">
    <Label for="number-hours">Time spent on the ticket</Label>
    <NumberInput
      id="number-hours"
      v-model="hours"
      aria-describedby="number-hours-hint"
      locale="en-GB"
      :max="24"
      :max-fraction-digits="2"
      :min="0"
      :step="0.25"
      suffix=" h"
    />
    <p
      id="number-hours-hint"
      class="m-0 text-xs text-muted-foreground"
    >
      In hours, quarter hours allowed. Saved: {{ hours ?? "nothing" }}.
    </p>
  </div>
</template>
