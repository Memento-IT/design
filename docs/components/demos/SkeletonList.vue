<script setup lang="ts">
import { Skeleton } from "@memento/ui/skeleton";
</script>

<template>
  <div
    aria-busy="true"
    aria-label="Loading the servers"
    class="flex max-w-md flex-col gap-1"
    role="status"
  >
    <div
      v-for="row in 4"
      :key="row"
      class="flex min-h-11 items-center gap-3 px-2 py-1.5"
    >
      <Skeleton class="size-7 rounded-md" />
      <div class="flex flex-1 flex-col gap-1.5">
        <Skeleton class="h-3.5 w-2/5" />
        <Skeleton class="h-3 w-3/5" />
      </div>
      <Skeleton class="h-3 w-10" />
    </div>
  </div>
</template>
