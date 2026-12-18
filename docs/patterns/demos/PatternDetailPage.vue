<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Callout } from "@memento/ui/callout";
import { PageHeader } from "@memento/ui/page-header";
import { Property, PropertyList } from "@memento/ui/property-list";
import { StatusDot } from "@memento/ui/status-dot";
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- The header: the title, one lead line, the page's actions on the right; its state, as
         properties under the title, not a sentence of badges. On a phone, the way back. -->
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
            <StatusDot
              decorative
              status="done"
            />Today, 02:14
          </Property>
          <Property label="Company">
            Fjord Logistikk AS
          </Property>
          <Property label="OS">
            <span class="font-mono">Windows Server 2022</span>
          </Property>
        </PropertyList>
      </template>
    </PageHeader>
    <Callout
      role="status"
      status="waiting"
    >
      The disk is 91 % full. Approve the extra 500 GB to keep the nightly backups running.
    </Callout>
  </div>
</template>
