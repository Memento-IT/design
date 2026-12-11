<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { NumberInput } from "@memento/ui/number-input";

const seats = ref<number | null>(25);
const days = ref<number | null>(30);
</script>

<template>
  <div class="grid max-w-xl gap-5 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="number-seats">Licences</Label>
      <NumberInput
        id="number-seats"
        v-model="seats"
        class="w-40"
        :max="300"
        :min="1"
        show-buttons
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="number-days">Keep backups for</Label>
      <NumberInput
        id="number-days"
        v-model="days"
        button-layout="stacked"
        class="w-48"
        :max="365"
        :max-fraction-digits="0"
        :min="7"
        show-buttons
        suffix=" days"
      />
    </div>
  </div>
</template>
