<script setup lang="ts">
import { Stat } from "@memento/ui/stat";
</script>

<template>
  <div class="grid grid-cols-2 gap-6 sm:grid-cols-4">
    <Stat
      delta="−4"
      hint="This week"
      label="Open tickets"
      trend="down"
      value="18"
    />
    <Stat
      delta="+6"
      hint="Across 5 companies"
      label="Laptops"
      trend="up"
      value="142"
    />
    <Stat
      delta="+12 %"
      hint="Of 10 TB"
      label="Backup storage"
      tone="warning"
      trend="up"
      value="7.8 TB"
    />
    <Stat
      delta="+1"
      hint="erp-db, last night"
      label="Failed backups"
      tone="destructive"
      trend="up"
      value="1"
    />
  </div>
</template>
