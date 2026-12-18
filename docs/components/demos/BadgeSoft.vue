<script setup lang="ts">
import { Badge } from "@memento/ui/badge";
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Badge
      soft
      variant="warning"
    >
      Waiting for approval
    </Badge>
    <Badge
      soft
      variant="info"
    >
      Approved
    </Badge>
    <Badge
      soft
      variant="success"
    >
      Paid
    </Badge>
    <Badge
      soft
      variant="destructive"
    >
      Refused
    </Badge>
    <Badge
      soft
      variant="secondary"
    >
      No budget
    </Badge>
  </div>
</template>
