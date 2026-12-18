<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { PageHeader } from "@memento/ui/page-header";
import { Property, PropertyList } from "@memento/ui/property-list";
import { StatusDot } from "@memento/ui/status-dot";
</script>

<template>
  <PageHeader
    :back="{ href: '#servers', label: 'Servers' }"
    class="mb-0"
    lead="The file server of Fjord Logistikk AS."
    title="fs01.fjord.local"
  >
    <Button variant="outline">
      <RefreshCw aria-hidden="true" /> Restart
    </Button>
    <Button>Run a backup</Button>
    <template #below>
      <PropertyList>
        <Property label="Status">
          <StatusDot
            decorative
            status="running"
          />Backing up
        </Property>
        <Property label="Last backup">
          Today, 02:14
        </Property>
        <Property label="OS">
          Windows Server 2022
        </Property>
      </PropertyList>
    </template>
  </PageHeader>
</template>
