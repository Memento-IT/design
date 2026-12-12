<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { Select, type SelectOption } from "@memento/ui/select";
import { StatusDot, type Status } from "@memento/ui/status-dot";

const server = ref("srv-fjord-01");
const company = ref<string | null>("fjord");
const SERVERS: (SelectOption & { status: Status })[] = [
    { value: "srv-fjord-01", label: "srv-fjord-01", status: "done" },
    { value: "srv-bygg-02", label: "srv-bygg-02", status: "running" },
    { value: "srv-nordlys-01", label: "srv-nordlys-01", status: "failed" }
];
const statusOf = (value: string | number) => SERVERS.find(s => s.value === value)?.status ?? "idle";
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <div class="flex flex-col gap-2">
      <Label for="select-server">Server</Label>
      <Select
        id="select-server"
        v-model="server"
        class="w-56"
        :options="SERVERS"
      >
        <template #option="{ option }">
          <StatusDot :status="statusOf(option.value)" />
          {{ option.label }}
        </template>
      </Select>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="select-company">Company (optional)</Label>
      <Select
        id="select-company"
        v-model="company"
        class="w-56"
        clearable
        :options="[{ value: 'fjord', label: 'Fjord Logistikk AS' }, { value: 'bygg', label: 'Bygg & Anlegg AS' }]"
        placeholder="All companies"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="select-small">Small</Label>
      <Select
        id="select-small"
        default-value="7"
        :options="[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }]"
        size="sm"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="select-invalid">Licence</Label>
      <Select
        id="select-invalid"
        invalid
        :options="[{ value: 'e3', label: 'Microsoft 365 E3' }, { value: 'bp', label: 'Business Premium' }]"
        placeholder="Pick a licence"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="select-disabled">Disabled</Label>
      <Select
        id="select-disabled"
        default-value="nb"
        disabled
        :options="[{ value: 'nb', label: 'Norwegian' }]"
      />
    </div>
  </div>
</template>
