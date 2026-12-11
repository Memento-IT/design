<script setup lang="ts">
import { Button } from "@memento/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@memento/ui/dialog";

const entries = Array.from({ length: 30 }, (_, i) => ({
    at: `${String(1 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
    what: i % 7 === 3 ? "Backup retried" : "Backup finished"
}));
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button variant="outline">
        Show the backup log
      </Button>
    </DialogTrigger>
    <DialogContent class="flex max-h-[85dvh] flex-col">
      <DialogHeader>
        <DialogTitle>Backup log, srv-file-01</DialogTitle>
        <DialogDescription>Last night, newest last.</DialogDescription>
      </DialogHeader>
      <ul class="rows -mx-6 m-0 min-h-0 list-none overflow-y-auto px-6 py-0">
        <li
          v-for="e in entries"
          :key="e.at"
          class="flex gap-3 py-1.5 text-sm"
        >
          <span class="w-12 font-mono text-xs text-muted-foreground tabular-nums">{{ e.at }}</span>
          <span>{{ e.what }}</span>
        </li>
      </ul>
    </DialogContent>
  </Dialog>
</template>
