<script setup lang="ts">
import { Button } from "@memento/ui/button";
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button>Save changes</Button>
    <Button variant="outline">
      Export
    </Button>
    <Button variant="secondary">
      Duplicate
    </Button>
    <Button variant="ghost">
      Cancel
    </Button>
    <Button variant="destructive">
      Delete server
    </Button>
    <Button variant="link">
      Show all
    </Button>
  </div>
</template>
