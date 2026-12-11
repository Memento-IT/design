<script setup lang="ts">
import { type Status, StatusDot } from "@memento/ui/status-dot";

const BACKUPS: { server: string; status: Status; word: string }[] = [
    { server: "srv-file-02", status: "running", word: "Copying" },
    { server: "srv-sql-01", status: "running", word: "Copying" },
    { server: "srv-mail-01", status: "failed", word: "Failed" },
    { server: "srv-web-03", status: "done", word: "Done" }
];
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      <span class="inline-flex items-center gap-1.5">
        <StatusDot
          decorative
          status="waiting"
        /> Approval needed
      </span>
      <span class="inline-flex items-center gap-1.5">
        <StatusDot
          decorative
          status="failed"
        /> CI failing
      </span>
      <span class="inline-flex items-center gap-1.5">
        <StatusDot
          decorative
          status="done"
        /> Merged
      </span>
    </div>
    <ul class="rows m-0 max-w-sm list-none p-0">
      <li
        v-for="b in BACKUPS"
        :key="b.server"
        class="flex min-h-10 items-center gap-2.5 px-1 text-sm"
      >
        <StatusDot
          :label="b.word"
          :status="b.status"
          still
        />
        <span class="flex-1 font-mono text-xs">{{ b.server }}</span>
        <span class="text-xs text-muted-foreground">{{ b.word }}</span>
      </li>
    </ul>
  </div>
</template>
