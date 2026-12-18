<script setup lang="ts">
import { Plus } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { ListSection } from "@memento/ui/list-section";
import { PageHeader } from "@memento/ui/page-header";
import { StatusDot, type Status } from "@memento/ui/status-dot";

/** Rows with hairlines, fixed right-hand columns, and one action in the last column. */
interface Row { name: string; company: string; size: string; when: string; status: Status; word: string; action?: string }
const GROUPS: { title: string; rows: Row[] }[] = [
    {
        title: "Needs you",
        rows: [
            { name: "mail01", company: "Fjord Logistikk AS", size: "212 GB", when: "02:00", status: "waiting", word: "Approve space", action: "Approve" },
            { name: "erp-db", company: "Nordlys Regnskap AS", size: "1.4 TB", when: "01:30", status: "failed", word: "Failed", action: "Retry" }
        ]
    },
    {
        title: "Tonight",
        rows: [
            { name: "fs01", company: "Fjord Logistikk AS", size: "860 GB", when: "02:14", status: "running", word: "Backing up" },
            { name: "intranet", company: "Bergvik Bygg AS", size: "38 GB", when: "03:00", status: "queued", word: "Queued" },
            { name: "crm", company: "Nordlys Regnskap AS", size: "96 GB", when: "00:42", status: "done", word: "Done" }
        ]
    }
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      lead="Every server's nightly backup, across the companies."
      title="Backups"
    >
      <Button>
        <Plus aria-hidden="true" /> Add a server
      </Button>
    </PageHeader>
    <ListSection
      v-for="group in GROUPS"
      :key="group.title"
      :count="group.rows.length"
      :title="group.title"
    >
      <ul class="rows m-0 list-none p-0">
        <li
          v-for="row in group.rows"
          :key="row.name"
          class="flex min-h-11 items-center gap-3 px-2 py-1.5"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium">{{ row.name }}</span>
            <span class="block truncate text-xs text-muted-foreground">{{ row.company }}</span>
          </span>
          <span class="w-16 shrink-0 text-right font-mono text-xs text-muted-foreground max-sm:hidden">{{ row.size }}</span>
          <span class="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground max-sm:hidden">{{ row.when }}</span>
          <span class="flex w-32 shrink-0 items-center gap-2 text-xs max-sm:w-28">
            <StatusDot
              decorative
              :status="row.status"
            /><span class="truncate">{{ row.word }}</span>
          </span>
          <span class="flex w-20 shrink-0 justify-end">
            <Button
              v-if="row.action"
              size="sm"
              variant="outline"
            >{{ row.action }}<span class="sr-only"> {{ row.name }}</span></Button>
          </span>
        </li>
      </ul>
    </ListSection>
  </div>
</template>
