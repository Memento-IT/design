<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Skeleton } from "@memento/ui/skeleton";

const loading = ref(true);
</script>

<template>
  <div class="flex max-w-sm flex-col gap-4">
    <div
      :aria-busy="loading"
      class="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
    >
      <template v-if="loading">
        <Skeleton class="h-4 w-1/2" />
        <Skeleton class="h-3 w-full" />
        <Skeleton class="h-3 w-4/5" />
      </template>
      <template v-else>
        <div class="text-sm font-medium">
          Backup of srv-file-02
        </div>
        <p class="m-0 text-sm text-muted-foreground">
          Last run tonight at 02:00. 418 GB copied to the offsite store.
        </p>
      </template>
    </div>
    <Button
      class="self-start"
      size="sm"
      variant="outline"
      @click="loading = !loading"
    >
      {{ loading ? "Show the content" : "Show the placeholder" }}
    </Button>
  </div>
</template>
