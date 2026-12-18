<script setup lang="ts">
import { computed, ref } from "vue";
import { Pagination } from "@memento/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@memento/ui/table";

// 47 backups, newest first, five a page. A real list asks the server for one page at a time.
const SERVERS = ["FS01, Fjord Logistikk", "DC01, Berg Regnskap", "SQL02, Fjord Logistikk", "FS02, Tind Arkitekter"];
const TOTAL = 47;
const PAGE_SIZE = 5;
const page = ref(1);

const rows = computed(() => Array.from({ length: PAGE_SIZE }, (_, i) => (page.value - 1) * PAGE_SIZE + i)
    .filter(n => n < TOTAL)
    .map(n => ({
        id: TOTAL - n,
        server: SERVERS[n % SERVERS.length]!,
        taken: new Date(Date.UTC(2026, 11, 18, 23 - (n % 24), 0) - Math.floor(n / 4) * 86_400_000)
            .toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }),
        size: 20 + ((n * 37) % 180)
    })));
</script>

<template>
  <div class="flex flex-col gap-3">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="w-16">
            Backup
          </TableHead>
          <TableHead>Server</TableHead>
          <TableHead class="w-40 max-sm:hidden">
            Taken
          </TableHead>
          <TableHead
            align="right"
            class="w-24"
          >
            Size
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow
          v-for="row in rows"
          :key="row.id"
        >
          <TableCell class="font-mono text-muted-foreground">
            #{{ row.id }}
          </TableCell>
          <TableCell>{{ row.server }}</TableCell>
          <TableCell class="text-muted-foreground max-sm:hidden">
            {{ row.taken }}
          </TableCell>
          <TableCell
            align="right"
            class="font-mono"
          >
            {{ row.size }} GB
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <Pagination
      v-model:page="page"
      label="Backups, pages"
      :page-size="PAGE_SIZE"
      show-range
      :total="TOTAL"
    />
  </div>
</template>
