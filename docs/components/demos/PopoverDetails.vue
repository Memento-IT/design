<script setup lang="ts">
import { Info } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@memento/ui/popover";
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="outline">
        <Info aria-hidden="true" /> Backup policy
      </Button>
    </PopoverTrigger>
    <PopoverContent
      align="start"
      class="flex flex-col gap-2"
    >
      <p class="m-0 font-medium">
        Nightly at 02:00
      </p>
      <p class="m-0 text-muted-foreground">
        Kept for 30 days on the NAS and 1 year in the cloud. A failed backup opens a ticket.
      </p>
      <a
        class="text-sm"
        href="#policy"
      >Read the whole policy</a>
    </PopoverContent>
  </Popover>
</template>
