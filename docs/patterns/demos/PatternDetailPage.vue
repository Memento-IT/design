<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Callout } from "@memento/ui/callout";
import { Property, PropertyList } from "@memento/ui/property-list";
import { StatusDot } from "@memento/ui/status-dot";
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- The header: the title, one lead line, the page's actions on the right. -->
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <h1 class="m-0 text-xl">
          fs01.fjord.local
        </h1>
        <p class="mt-1 mb-0 text-muted-foreground">
          The file server of Fjord Logistikk AS.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline">
          <RefreshCw aria-hidden="true" /> Restart
        </Button>
        <Button>Run a backup</Button>
      </div>
    </div>
    <!-- Its state, as properties under the title: not a sentence of badges. -->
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
    <Callout
      role="status"
      status="waiting"
    >
      The disk is 91 % full. Approve the extra 500 GB to keep the nightly backups running.
    </Callout>
  </div>
</template>
