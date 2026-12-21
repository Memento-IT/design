<script setup lang="ts">
import { notify, toast } from "@memento/ui/sonner";

import { Button } from "@memento/ui/button";

let ticket = 4821;
function archive () {
    const number = ticket++;
    notify.success(`Ticket #${number} archived`, {
        undo: () => notify.info(`Ticket #${number} is back in the queue`)
    });
}
function sync () {
    toast.promise(new Promise(resolve => setTimeout(resolve, 2000)), {
        loading: "Syncing users from Entra…",
        success: "128 users synced",
        error: "The sync failed"
    });
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      variant="outline"
      @click="archive"
    >
      Archive with undo
    </Button>
    <Button
      variant="outline"
      @click="sync"
    >
      Sync, then confirm
    </Button>
  </div>
</template>
