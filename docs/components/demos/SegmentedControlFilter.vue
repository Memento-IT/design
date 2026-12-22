<script setup lang="ts">
import { computed, ref } from "vue";

import { SegmentedControl, SegmentedLabel, type SegmentedOption } from "@memento/ui/segmented-control";

type Show = "open" | "waiting" | "closed";
const TICKETS = [
    { id: 4821, title: "New laptop for Ingrid Berg", status: "open" },
    { id: 4817, title: "VPN drops every hour", status: "open" },
    { id: 4809, title: "Licence for Fjord Logistikk AS", status: "waiting" },
    { id: 4802, title: "Printer on floor 2 jams", status: "closed" }
];
const show = ref<Show>("open");
const OPTIONS: SegmentedOption<Show>[] = [
    { value: "open", label: "Open" },
    { value: "waiting", label: "Waiting" },
    { value: "closed", label: "Closed" }
];
const countOf = (value: string | number) => TICKETS.filter(t => t.status === value).length;
const rows = computed(() => TICKETS.filter(t => t.status === show.value));
</script>

<template>
  <div class="flex max-w-md flex-col gap-3">
    <SegmentedControl
      v-model="show"
      aria-label="Show tickets"
      fluid
      :options="OPTIONS"
    >
      <template #option="{ option }">
        <SegmentedLabel :text="option.label" />
        <span class="text-xs text-muted-foreground tabular-nums">{{ countOf(option.value) }}</span>
      </template>
    </SegmentedControl>
    <ul class="m-0 list-none p-0">
      <li
        v-for="t in rows"
        :key="t.id"
        class="flex min-h-10 items-center gap-3 px-1 text-sm"
      >
        <span class="w-12 font-mono text-xs text-muted-foreground tabular-nums">#{{ t.id }}</span>
        {{ t.title }}
      </li>
    </ul>
    <div class="flex flex-wrap items-center gap-4">
      <SegmentedControl
        aria-label="Chart"
        default-value="bars"
        :options="[{ value: 'bars', label: 'Bars' }, { value: 'lines', label: 'Lines' }, { value: 'stacked', label: 'Stacked areas' }]"
        size="sm"
      />
      <SegmentedControl
        aria-label="Report"
        default-value="pdf"
        disabled
        :options="[{ value: 'pdf', label: 'PDF' }, { value: 'csv', label: 'CSV' }]"
      />
    </div>
  </div>
</template>
