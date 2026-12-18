<script setup lang="ts">
import { Building2, HardDrive } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Property, PropertyList } from "@memento/ui/property-list";
import { ResponsiveDialog } from "@memento/ui/responsive-dialog";
import { StatusDot } from "@memento/ui/status-dot";

const open = ref(false);
</script>

<template>
  <Button
    variant="outline"
    @click="open = true"
  >
    Open srv-fjord-01
  </Button>
  <ResponsiveDialog
    v-model:open="open"
    description="File and print server for the Drammen office."
    desktop="sheet"
    title="srv-fjord-01"
  >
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
    </PropertyList>
    <template #footer>
      <Button variant="outline">
        Restart
      </Button>
    </template>
  </ResponsiveDialog>
</template>
