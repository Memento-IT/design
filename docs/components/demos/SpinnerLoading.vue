<script setup lang="ts">
import { Spinner } from "@memento/ui/spinner";
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner decorative />
      Loading the servers…
    </div>
    <div class="flex items-center gap-2 text-sm">
      <Spinner
        label="Atlas is syncing the mailboxes"
        tone="info"
      />
      Atlas is syncing the mailboxes of Nordlys Regnskap AS
    </div>
  </div>
</template>
