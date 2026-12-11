<script setup lang="ts">
import { HardDrive, Laptop, Server } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { ListRow } from "@memento/ui/list-row";
</script>

<template>
  <div class="rows">
    <ListRow
      meta="Ubuntu 24.04 · last backup 02:00"
      title="srv-fjord-01"
    >
      <template #leading>
        <Server aria-hidden="true" />
      </template>
      <template #trailing>
        <Button
          size="sm"
          variant="outline"
        >
          Open
        </Button>
      </template>
    </ListRow>
    <ListRow
      meta="Windows 11 · Ingrid Berg"
      title="LT-0142"
    >
      <template #leading>
        <Laptop aria-hidden="true" />
      </template>
      <template #extra>
        <span class="text-xs text-warning-foreground">Disk encryption is off</span>
      </template>
      <template #trailing>
        <Button
          size="sm"
          variant="outline"
        >
          Open
        </Button>
      </template>
    </ListRow>
    <ListRow
      meta="Synology · 4 TB, 61 % used"
      title="nas-backup"
    >
      <template #leading>
        <HardDrive aria-hidden="true" />
      </template>
      <template #trailing>
        <Button
          size="sm"
          variant="outline"
        >
          Open
        </Button>
      </template>
    </ListRow>
  </div>
</template>
