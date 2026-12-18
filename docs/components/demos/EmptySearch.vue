<script setup lang="ts">
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@memento/ui/empty";
</script>

<template>
  <Empty size="sm">
    <EmptyHeader>
      <EmptyTitle class="text-sm">
        No laptop matches «LT-09»
      </EmptyTitle>
      <EmptyDescription>Check the number, or <a href="#clear">clear the search</a>.</EmptyDescription>
    </EmptyHeader>
  </Empty>
</template>
