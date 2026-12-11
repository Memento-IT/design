<script setup lang="ts">
import { Building2, HardDrive } from "lucide-vue-next";

import { Property, PropertyList } from "@memento/ui/property-list";
import { StatusDot } from "@memento/ui/status-dot";
import { Switch } from "@memento/ui/switch";
</script>

<template>
  <div class="flex flex-col gap-4">
    <div>
      <h3 class="m-0 text-xl">
        srv-fjord-01
      </h3>
      <p class="m-0 text-muted-foreground">
        File and print server for the Drammen office.
      </p>
    </div>
    <PropertyList>
      <Property label="Status">
        <StatusDot
          decorative
          status="running"
        /> Backing up
      </Property>
      <Property label="Company">
        <Building2
          aria-hidden="true"
          class="size-3.5 text-muted-foreground"
        /> Fjord Logistikk AS
      </Property>
      <Property label="Disk">
        <HardDrive
          aria-hidden="true"
          class="size-3.5 text-muted-foreground"
        /> 412 of 960 GB
      </Property>
      <Property label="IP address">
        <span class="font-mono">10.20.0.14</span>
      </Property>
      <Property
        label="Monitoring"
        plain
      >
        <Switch
          aria-label="Monitoring"
          :default-value="true"
        />
      </Property>
    </PropertyList>
  </div>
</template>
