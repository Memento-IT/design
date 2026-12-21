<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";
import { ref } from "vue";
import { notify } from "@memento/ui/sonner";

import { Button } from "@memento/ui/button";

/** A refresh of a list already on screen fails: the list stays, a toast says so. */
const SERVERS = [
    { name: "fs01", company: "Fjord Logistikk AS", size: "860 GB" },
    { name: "mail01", company: "Fjord Logistikk AS", size: "212 GB" }
];
const refreshing = ref(false);
function refresh () {
    refreshing.value = true;
    setTimeout(() => {
        refreshing.value = false;
        notify.error("The servers did not refresh", { description: "The list shows them as of 10:42.", action: { label: "Try again", onClick: refresh } });
    }, 900);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <Button
      class="self-end"
      :loading="refreshing"
      size="sm"
      variant="outline"
      @click="refresh"
    >
      <RefreshCw aria-hidden="true" /> Refresh
    </Button>
    <ul class="rows m-0 list-none p-0">
      <li
        v-for="server in SERVERS"
        :key="server.name"
        class="flex min-h-11 items-center gap-3 px-2 py-1.5"
      >
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium">{{ server.name }}</span>
          <span class="block truncate text-xs text-muted-foreground">{{ server.company }}</span>
        </span>
        <span class="w-16 shrink-0 text-right font-mono text-xs text-muted-foreground">{{ server.size }}</span>
      </li>
    </ul>
  </div>
</template>
