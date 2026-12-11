<script setup lang="ts">
import { Button } from "@memento/ui/button";
import { type Status, StatusDot } from "@memento/ui/status-dot";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@memento/ui/table";

const LICENCES: { name: string; company: string; seats: number; used: number; status: Status; word: string }[] = [
    { name: "Microsoft 365 Business", company: "Fjord Logistikk AS", seats: 42, used: 40, status: "waiting", word: "Renew by 14 Dec" },
    { name: "Adobe Acrobat Pro", company: "Fjord Logistikk AS", seats: 8, used: 8, status: "done", word: "Active" },
    { name: "Microsoft 365 Business", company: "Berg Regnskap AS", seats: 12, used: 9, status: "done", word: "Active" },
    { name: "ESET Endpoint", company: "Berg Regnskap AS", seats: 15, used: 15, status: "failed", word: "Expired" }
];
</script>

<template>
  <Table>
    <TableCaption>Licences of two customers, December.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Licence</TableHead>
        <TableHead>Company</TableHead>
        <TableHead class="w-20 text-right">
          Seats
        </TableHead>
        <TableHead class="w-20 text-right">
          In use
        </TableHead>
        <TableHead class="w-40">
          Status
        </TableHead>
        <TableHead class="w-24">
          <span class="sr-only">Action</span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="l in LICENCES"
        :key="l.name + l.company"
      >
        <TableCell class="font-medium">
          {{ l.name }}
        </TableCell>
        <TableCell class="text-muted-foreground">
          {{ l.company }}
        </TableCell>
        <TableCell class="text-right font-mono tabular-nums">
          {{ l.seats }}
        </TableCell>
        <TableCell class="text-right font-mono tabular-nums">
          {{ l.used }}
        </TableCell>
        <TableCell>
          <span class="inline-flex items-center gap-1.5">
            <StatusDot
              decorative
              :status="l.status"
            />{{ l.word }}
          </span>
        </TableCell>
        <TableCell>
          <Button
            size="sm"
            variant="outline"
          >
            Open
          </Button>
        </TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell colspan="2">
          Total
        </TableCell>
        <TableCell class="text-right font-mono tabular-nums">
          77
        </TableCell>
        <TableCell class="text-right font-mono tabular-nums">
          72
        </TableCell>
        <TableCell colspan="2" />
      </TableRow>
    </TableFooter>
  </Table>
</template>
