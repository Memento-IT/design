<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Kbd, KbdGroup } from "@memento/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@memento/ui/tooltip";
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button
        aria-label="Refresh"
        size="icon"
        variant="outline"
      >
        <RefreshCw aria-hidden="true" />
      </Button>
    </TooltipTrigger>
    <TooltipContent class="flex items-center gap-2">
      Refresh
      <KbdGroup>
        <Kbd>⇧</Kbd>
        <Kbd>R</Kbd>
      </KbdGroup>
    </TooltipContent>
  </Tooltip>
</template>
