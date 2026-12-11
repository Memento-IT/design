<script setup lang="ts">
import { computed, ref } from "vue";

import { Tabs, TabsList, TabsTrigger } from "@memento/ui/tabs";

const TICKETS = [
    { id: 4821, title: "New laptop for Ingrid Berg", open: true },
    { id: 4817, title: "VPN drops every hour", open: true },
    { id: 4802, title: "Printer on floor 2 jams", open: false }
];
const show = ref<string | number>("open");
const rows = computed(() => TICKETS.filter(t => show.value === "all" || t.open === (show.value === "open")));
</script>

<template>
  <div class="flex max-w-lg flex-col gap-3">
    <Tabs v-model="show">
      <TabsList aria-label="Show tickets">
        <TabsTrigger value="open">
          Open
        </TabsTrigger>
        <TabsTrigger value="closed">
          Closed
        </TabsTrigger>
        <TabsTrigger value="all">
          All
        </TabsTrigger>
      </TabsList>
    </Tabs>
    <ul class="rows m-0 list-none p-0">
      <li
        v-for="t in rows"
        :key="t.id"
        class="flex min-h-10 items-center gap-3 px-1 text-sm"
      >
        <span class="w-12 font-mono text-xs text-muted-foreground tabular-nums">#{{ t.id }}</span>
        {{ t.title }}
      </li>
    </ul>
  </div>
</template>
