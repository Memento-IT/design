<script setup lang="ts">
import { Download, Pencil, Trash2 } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { Kbd } from "@memento/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@memento/ui/tooltip";
</script>

<template>
  <div class="flex items-center gap-2">
    <Tooltip>
      <TooltipTrigger as-child>
        <Button
          aria-label="Edit"
          size="icon"
          variant="outline"
        >
          <Pencil aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Edit <Kbd>E</Kbd></TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger as-child>
        <Button
          aria-label="Download the report"
          size="icon"
          variant="outline"
        >
          <Download aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Download the report</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger as-child>
        <Button
          aria-label="Delete"
          size="icon"
          variant="outline"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Delete</TooltipContent>
    </Tooltip>
  </div>
</template>
