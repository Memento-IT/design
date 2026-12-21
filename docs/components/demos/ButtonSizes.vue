<script setup lang="ts">
import { Plus, RefreshCw, Trash2 } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";

const syncing = ref(false);
function sync () {
    syncing.value = true;
    setTimeout(() => (syncing.value = false), 1500);
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button size="xs">
      Extra small
    </Button>
    <Button size="sm">
      Small
    </Button>
    <Button>Default</Button>
    <Button>
      <Plus aria-hidden="true" /> New ticket
    </Button>
    <Button
      aria-label="Delete"
      size="icon"
      variant="outline"
    >
      <Trash2 aria-hidden="true" />
    </Button>
    <Button
      :loading="syncing"
      variant="outline"
      @click="sync"
    >
      <RefreshCw
        v-if="!syncing"
        aria-hidden="true"
      /> {{ syncing ? "Syncing…" : "Sync now" }}
    </Button>
    <Button loading>
      Saving changes
    </Button>
    <Button disabled>
      Disabled
    </Button>
  </div>
</template>
