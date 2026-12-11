<script setup lang="ts">
import { Button } from "@memento/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@memento/ui/tooltip";

const SIDES = ["top", "right", "bottom", "left"] as const;
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Tooltip
      v-for="side in SIDES"
      :key="side"
    >
      <TooltipTrigger as-child>
        <Button variant="outline">
          {{ side }}
        </Button>
      </TooltipTrigger>
      <TooltipContent :side="side">
        Last backup 02:00
      </TooltipContent>
    </Tooltip>
  </div>
</template>
