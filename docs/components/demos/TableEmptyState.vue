<script setup lang="ts">
import { Table, TableBody, TableEmpty, TableHead, TableHeader, TableRow } from "@memento/ui/table";
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Laptop</TableHead>
        <TableHead>User</TableHead>
        <TableHead class="text-right">
          Warranty until
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableEmpty :colspan="3">
        <span class="text-muted-foreground">No laptop is out of warranty this year.</span>
      </TableEmpty>
    </TableBody>
  </Table>
</template>
