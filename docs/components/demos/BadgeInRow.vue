<script setup lang="ts">
import { Badge } from "@memento/ui/badge";
</script>

<template>
  <ul class="rows m-0 list-none p-0">
    <li class="flex items-center gap-3 py-2">
      <span class="min-w-0 flex-1 truncate text-sm font-medium">srv-file-01</span>
      <span class="flex w-20 justify-end">
        <Badge variant="outline">
          Linux
        </Badge>
      </span>
      <Badge
        class="w-24 justify-end"
        variant="secondary"
      >
        Backed up
      </Badge>
    </li>
    <li class="flex items-center gap-3 py-2">
      <span class="min-w-0 flex-1 truncate text-sm font-medium">srv-file-02</span>
      <span class="flex w-20 justify-end">
        <Badge variant="outline">
          Linux
        </Badge>
      </span>
      <Badge
        class="w-24 justify-end"
        variant="destructive"
      >
        Backup failed
      </Badge>
    </li>
    <li class="flex items-center gap-3 py-2">
      <span class="min-w-0 flex-1 truncate text-sm font-medium">srv-print-01</span>
      <span class="flex w-20 justify-end">
        <Badge variant="outline">
          Windows
        </Badge>
      </span>
      <Badge
        class="w-24 justify-end"
        variant="warning"
      >
        Update waits
      </Badge>
    </li>
  </ul>
</template>
