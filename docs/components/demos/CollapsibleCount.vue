<script setup lang="ts">
import { ref } from "vue";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@memento/ui/collapsible";

const open = ref(false);
const older = [
    { day: "Mon 14 Dec", size: "412 GB" },
    { day: "Sun 13 Dec", size: "411 GB" },
    { day: "Sat 12 Dec", size: "409 GB" },
];
</script>

<template>
  <Collapsible v-model:open="open">
    <CollapsibleTrigger>
      Older backups
      <span class="font-mono text-xs tabular-nums">{{ older.length }}</span>
    </CollapsibleTrigger>
    <CollapsibleContent class="pt-1">
      <ul class="rows m-0 list-none p-0 text-sm">
        <li
          v-for="b in older"
          :key="b.day"
          class="flex justify-between py-2"
        >
          <span>{{ b.day }}</span>
          <span class="font-mono text-muted-foreground tabular-nums">{{ b.size }}</span>
        </li>
      </ul>
    </CollapsibleContent>
  </Collapsible>
</template>
