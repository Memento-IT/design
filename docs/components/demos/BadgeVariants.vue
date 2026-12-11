<script setup lang="ts">
import { Badge } from "@memento/ui/badge";
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <Badge>New</Badge>
    <Badge variant="outline">
      Windows 11
    </Badge>
    <Badge variant="secondary">
      Archived
    </Badge>
    <Badge variant="success">
      Renewed
    </Badge>
    <Badge variant="info">
      Syncing
    </Badge>
    <Badge variant="warning">
      Needs approval
    </Badge>
    <Badge variant="destructive">
      Offline
    </Badge>
  </div>
</template>
