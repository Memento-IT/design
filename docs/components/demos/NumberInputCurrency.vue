<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { NumberInput } from "@memento/ui/number-input";

const licence = ref<number | null>(129);
const budget = ref<number | null>(4500);
</script>

<template>
  <div class="grid max-w-xl gap-5 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="number-licence">Price per licence, per month</Label>
      <NumberInput
        id="number-licence"
        v-model="licence"
        align="end"
        currency="NOK"
        locale="nb-NO"
        :min="0"
        mode="currency"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="number-budget">Hardware budget, Fjord Logistikk AS</Label>
      <NumberInput
        id="number-budget"
        v-model="budget"
        align="end"
        currency="EUR"
        locale="fr-FR"
        :max-fraction-digits="0"
        :min="0"
        mode="currency"
      />
    </div>
  </div>
</template>
