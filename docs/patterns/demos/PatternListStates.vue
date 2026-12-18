<script setup lang="ts">
import { HardDrive, Plus } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@memento/ui/empty";
import { ErrorState } from "@memento/ui/error-state";
import { SegmentedControl, type SegmentedOption } from "@memento/ui/segmented-control";
import { Skeleton } from "@memento/ui/skeleton";

/** One list, its four states: pick one above it. Trying again loads it for real. */
type State = "loading" | "failed" | "empty" | "loaded";
const OPTIONS: SegmentedOption<State>[] = [
    { value: "loading", label: "Loading" },
    { value: "failed", label: "Failed" },
    { value: "empty", label: "Empty" },
    { value: "loaded", label: "Loaded" }
];
const SERVERS = [
    { name: "fs01", company: "Fjord Logistikk AS", size: "860 GB" },
    { name: "mail01", company: "Fjord Logistikk AS", size: "212 GB" },
    { name: "erp-db", company: "Nordlys Regnskap AS", size: "1.4 TB" }
];
const state = ref<State>("failed");
const retrying = ref(false);
function retry () {
    retrying.value = true;
    setTimeout(() => {
        retrying.value = false;
        state.value = "loaded";
    }, 1200);
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <SegmentedControl
      v-model="state"
      aria-label="State of the list"
      class="self-start"
      :options="OPTIONS"
      size="sm"
    />
    <div
      v-if="state === 'loading'"
      aria-busy="true"
      aria-label="Loading the servers"
      class="flex flex-col"
      role="status"
    >
      <div
        v-for="row in 3"
        :key="row"
        class="flex min-h-11 items-center gap-3 px-2 py-1.5"
      >
        <div class="flex flex-1 flex-col gap-1.5">
          <Skeleton class="h-3.5 w-1/3" />
          <Skeleton class="h-3 w-1/2" />
        </div>
        <Skeleton class="h-3 w-12" />
      </div>
    </div>
    <ErrorState
      v-else-if="state === 'failed'"
      description="The server did not answer in time (504)."
      :retrying="retrying"
      title="The servers did not load"
      @retry="retry"
    />
    <Empty v-else-if="state === 'empty'">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HardDrive aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No servers yet</EmptyTitle>
        <EmptyDescription>Add the first server to watch its backups and updates.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>
          <Plus aria-hidden="true" /> Add a server
        </Button>
      </EmptyContent>
    </Empty>
    <ul
      v-else
      class="rows m-0 list-none p-0"
    >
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
