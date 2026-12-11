<script setup lang="ts">
import { StatusDot } from "@memento/ui/status-dot";

/** The colour rule, as a list shows it: the mark carries the colour, the word says it. */
const ROWS = [
    { status: "running", word: "Backing up", what: "Fjord Logistikk AS · file server", meaning: "Blue: the product at work, and what you can act with." },
    { status: "waiting", word: "Needs your approval", what: "Licence renewal · Microsoft 365", meaning: "Orange: it waits on you." },
    { status: "failed", word: "Failed", what: "Nightly backup · mail server", meaning: "Red: broken or urgent." },
    { status: "done", word: "Done", what: "Laptop set up · Ingrid Berg", meaning: "Grey: done and fine. Not green." }
] as const;
</script>

<template>
  <ul class="rows m-0 list-none p-0">
    <li
      v-for="row in ROWS"
      :key="row.status"
      class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5"
    >
      <span class="flex w-48 shrink-0 items-center gap-2 text-sm font-medium">
        <StatusDot
          decorative
          :status="row.status"
        />{{ row.word }}
      </span>
      <span class="min-w-0 flex-1 text-sm text-muted-foreground">{{ row.what }}</span>
      <span class="basis-full text-xs text-muted-foreground md:basis-64">{{ row.meaning }}</span>
    </li>
  </ul>
</template>
