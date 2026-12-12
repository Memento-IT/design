<script setup lang="ts">
import { ref } from "vue";

import { Combobox, type ComboboxGroup, type ComboboxOption } from "@memento/ui/combobox";
import { Label } from "@memento/ui/label";
import { StatusDot, type Status } from "@memento/ui/status-dot";

type Server = ComboboxOption & { status: Status };
const SERVERS: ComboboxGroup<Server>[] = [
    {
        heading: "Fjord Logistikk AS",
        options: [
            { value: "srv-fjord-01", label: "srv-fjord-01", description: "File server · Done", status: "done" },
            { value: "srv-fjord-02", label: "srv-fjord-02", description: "Backups · Running", status: "running" }
        ]
    },
    {
        heading: "Nordlys Bygg AS",
        options: [
            { value: "srv-nordlys-01", label: "srv-nordlys-01", description: "Domain controller · Failed", status: "failed" },
            { value: "srv-nordlys-02", label: "srv-nordlys-02", description: "Print server · Waiting on you", status: "waiting" }
        ]
    },
    {
        heading: "Retired",
        options: [{ value: "srv-bygg-old", label: "srv-bygg-old", description: "Switched off in March", status: "idle", disabled: true }]
    }
];

const server = ref<string | null>("srv-fjord-02");
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <div class="flex w-72 max-w-full flex-col gap-2">
      <Label for="combobox-server">Server</Label>
      <Combobox
        id="combobox-server"
        v-model="server"
        clearable
        :options="SERVERS"
        placeholder="Find a server"
      >
        <template #leading="{ option }">
          <StatusDot
            decorative
            :status="option.status"
            still
          />
        </template>
      </Combobox>
    </div>
    <div class="flex w-56 max-w-full flex-col gap-2">
      <Label for="combobox-small">Small</Label>
      <Combobox
        id="combobox-small"
        :options="[{ value: 'ingrid', label: 'Ingrid Berg' }]"
        placeholder="Type a name"
        size="sm"
      />
    </div>
    <div class="flex w-56 max-w-full flex-col gap-2">
      <Label for="combobox-disabled">Disabled</Label>
      <Combobox
        id="combobox-disabled"
        default-value="ole"
        disabled
        :options="[{ value: 'ole', label: 'Ole Hansen' }]"
      />
    </div>
  </div>
</template>
