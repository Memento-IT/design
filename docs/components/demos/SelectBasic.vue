<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { Select, type SelectOption } from "@memento/ui/select";

const plan = ref<string>();
const PLANS: SelectOption[] = [
    { value: "basic", label: "Business Basic" },
    { value: "standard", label: "Business Standard" },
    { value: "premium", label: "Business Premium" },
    { value: "e5", label: "Enterprise E5", disabled: true }
];
</script>

<template>
  <div class="flex flex-col gap-2">
    <Label for="select-plan">Microsoft 365 plan</Label>
    <Select
      id="select-plan"
      v-model="plan"
      class="w-64 max-w-full"
      :options="PLANS"
      placeholder="Pick a plan"
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ plan ? `Picked: ${plan}` : "Nothing picked yet." }}
    </p>
  </div>
</template>
