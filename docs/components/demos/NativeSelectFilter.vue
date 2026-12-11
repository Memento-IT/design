<script setup lang="ts">
import { computed, ref } from "vue";

import { Label } from "@memento/ui/label";
import { NativeSelect } from "@memento/ui/native-select";

const company = ref("");
const COMPANIES = ["Fjord Logistikk AS", "Bergen Bygg AS", "Nordlys Regnskap AS"];
const shown = computed(() => (company.value ? `Tickets from ${company.value}` : "Tickets from every company"));
</script>

<template>
  <div class="flex flex-col gap-2">
    <Label for="native-company">Company</Label>
    <NativeSelect
      id="native-company"
      v-model="company"
      class="w-64 max-w-full"
    >
      <option value="">
        All companies
      </option>
      <option
        v-for="name in COMPANIES"
        :key="name"
        :value="name"
      >
        {{ name }}
      </option>
    </NativeSelect>
    <p class="m-0 text-xs text-muted-foreground">
      {{ shown }}
    </p>
  </div>
</template>
