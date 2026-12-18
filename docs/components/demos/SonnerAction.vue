<script setup lang="ts">
import { toast } from "@memento/ui/sonner";

import { Button } from "@memento/ui/button";

function archive () {
    toast("Ticket #4821 archived", {
        action: { label: "Undo", onClick: () => toast("Ticket #4821 is back in the queue") }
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
