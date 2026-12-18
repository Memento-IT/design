<script setup lang="ts">
import { computed, ref } from "vue";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableSort } from "@memento/ui/table";

interface Licence { name: string; company: string; seats: number; used: number; renews: string }
type Column = "name" | "company" | "seats" | "used" | "renews";

const LICENCES: Licence[] = [
    { name: "Microsoft 365 Business", company: "Fjord Logistikk AS", seats: 42, used: 40, renews: "2027-01-14" },
    { name: "Adobe Acrobat Pro", company: "Fjord Logistikk AS", seats: 8, used: 8, renews: "2027-06-01" },
    { name: "Microsoft 365 Business", company: "Berg Regnskap AS", seats: 12, used: 9, renews: "2027-03-20" },
    { name: "ESET Endpoint", company: "Berg Regnskap AS", seats: 15, used: 15, renews: "2026-12-02" },
    { name: "Autodesk AutoCAD", company: "Tind Arkitekter AS", seats: 6, used: 4, renews: "2027-09-30" }
];

// One sorted column at a time. The table only says what was asked; the page sorts (here, in the
// browser; a long list asks the server).
const sortBy = ref<Column>("seats");
const direction = ref<"asc" | "desc">("desc");
const sortOf = (column: Column): TableSort => (sortBy.value === column ? direction.value : null);
function onSort (column: Column, next: "asc" | "desc") {
    sortBy.value = column;
    direction.value = next;
}

const rows = computed(() => {
    const sign = direction.value === "asc" ? 1 : -1;
    return [...LICENCES].sort((a, b) => {
        const x = a[sortBy.value];
        const y = b[sortBy.value];
        return (x < y ? -1 : x > y ? 1 : 0) * sign;
    });
});
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead
          :sort="sortOf('name')"
          sortable
          @sort="onSort('name', $event)"
        >
          Licence
        </TableHead>
        <TableHead
          :sort="sortOf('company')"
          sortable
          @sort="onSort('company', $event)"
        >
          Company
        </TableHead>
        <TableHead
          align="right"
          class="w-24"
          :sort="sortOf('seats')"
          sortable
          @sort="onSort('seats', $event)"
        >
          Seats
        </TableHead>
        <TableHead
          align="right"
          class="w-24"
          :sort="sortOf('used')"
          sortable
          @sort="onSort('used', $event)"
        >
          In use
        </TableHead>
        <TableHead
          align="right"
          class="w-32"
          :sort="sortOf('renews')"
          sortable
          @sort="onSort('renews', $event)"
        >
          Renews
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="l in rows"
        :key="l.name + l.company"
      >
        <TableCell class="font-medium">
          {{ l.name }}
        </TableCell>
        <TableCell class="text-muted-foreground">
          {{ l.company }}
        </TableCell>
        <TableCell
          align="right"
          class="font-mono"
        >
          {{ l.seats }}
        </TableCell>
        <TableCell
          align="right"
          class="font-mono"
        >
          {{ l.used }}
        </TableCell>
        <TableCell align="right">
          {{ date(l.renews) }}
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
