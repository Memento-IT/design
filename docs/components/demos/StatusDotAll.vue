<script setup lang="ts">
import { type Status, StatusDot } from "@memento/ui/status-dot";

const ROWS: { status: Status; word: string; means: string }[] = [
    { status: "running", word: "Running", means: "The product is at work on it." },
    { status: "waiting", word: "Waiting on you", means: "A person must act: approve, answer, sign." },
    { status: "queued", word: "Queued", means: "In line, nothing to do." },
    { status: "done", word: "Done", means: "Finished and fine." },
    { status: "failed", word: "Failed", means: "Broken: it needs a look." },
    { status: "blocked", word: "Blocked", means: "Cannot go on until something else is fixed." },
    { status: "idle", word: "Idle", means: "Nothing going on." }
];
</script>

<template>
  <ul class="m-0 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
    <li
      v-for="row in ROWS"
      :key="row.status"
      class="flex items-start gap-2.5"
    >
      <StatusDot
        class="mt-0.5"
        decorative
        :status="row.status"
      />
      <span>
        <span class="block text-sm font-medium">{{ row.word }}</span>
        <span class="block text-xs text-muted-foreground">{{ row.means }}</span>
      </span>
    </li>
  </ul>
</template>
