<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { MultiSelect, type MultiSelectOption } from "@memento/ui/multi-select";

const COMPANIES: MultiSelectOption[] = [
    { value: "fjord", label: "Fjord Logistikk AS" },
    { value: "bygg", label: "Bygg & Anlegg AS" },
    { value: "nordlys", label: "Nordlys Regnskap AS" }
];
const companies = ref<string[]>(["fjord", "bygg", "nordlys"]);
const licences = ref<string[]>([]);
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <div class="flex flex-col gap-2">
      <Label for="multi-count">Companies</Label>
      <MultiSelect
        id="multi-count"
        v-model="companies"
        class="w-56"
        display="count"
        :options="COMPANIES"
        placeholder="All companies"
        selected-label="{0} companies"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="multi-small">Small</Label>
      <MultiSelect
        id="multi-small"
        :default-value="['fjord']"
        :options="COMPANIES"
        size="sm"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="multi-invalid">Licences</Label>
      <MultiSelect
        id="multi-invalid"
        v-model="licences"
        class="w-56"
        invalid
        :options="[{ value: 'e3', label: 'Microsoft 365 E3' }, { value: 'bp', label: 'Business Premium' }]"
        placeholder="Pick at least one"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="multi-disabled">Disabled</Label>
      <MultiSelect
        id="multi-disabled"
        :default-value="['fjord']"
        disabled
        :options="COMPANIES"
      />
    </div>
  </div>
</template>
