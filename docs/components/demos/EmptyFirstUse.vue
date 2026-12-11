<script setup lang="ts">
import { HardDrive, Plus } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@memento/ui/empty";
</script>

<template>
  <Empty class="border">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <HardDrive aria-hidden="true" />
      </EmptyMedia>
      <EmptyTitle>No servers yet</EmptyTitle>
      <EmptyDescription>Add Fjord Logistikk AS's first server to watch its backups and updates.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button>
        <Plus aria-hidden="true" /> Add a server
      </Button>
    </EmptyContent>
  </Empty>
</template>
