<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { MultiSelect, type MultiSelectOption } from "@memento/ui/multi-select";

const servers = ref<string[]>(["srv-fjord-01", "srv-bygg-02"]);
const SERVERS: MultiSelectOption[] = [
    { value: "srv-fjord-01", label: "srv-fjord-01" },
    { value: "srv-fjord-02", label: "srv-fjord-02" },
    { value: "srv-bygg-01", label: "srv-bygg-01" },
    { value: "srv-bygg-02", label: "srv-bygg-02" },
    { value: "srv-nordlys-01", label: "srv-nordlys-01" },
    { value: "srv-nordlys-02", label: "srv-nordlys-02" },
    { value: "srv-old-09", label: "srv-old-09 (retired)", disabled: true }
];
</script>

<template>
  <div class="flex w-80 max-w-full flex-col gap-2">
    <Label for="multi-servers">Servers to patch</Label>
    <MultiSelect
      id="multi-servers"
      v-model="servers"
      class="w-full"
      clearable
      filter
      filter-placeholder="Find a server"
      :options="SERVERS"
      placeholder="Pick the servers"
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ servers.length ? `${servers.length} picked: ${servers.join(", ")}` : "Nothing picked yet." }}
    </p>
  </div>
</template>
