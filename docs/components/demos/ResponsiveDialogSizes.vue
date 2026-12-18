<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ResponsiveDialog } from "@memento/ui/responsive-dialog";

type Size = "sm" | "md" | "lg" | "xl";

// One width per kind of task, from the scale; the phone's sheet is the screen's width whatever it is.
const sizes: { size: Size; label: string; title: string; task: string }[] = [
    { size: "sm", label: "Small", title: "Filter the tickets", task: "A short form, filters, a confirmation, a picker." },
    { size: "md", label: "Medium", title: "Ticket #4021", task: "A working panel: a ticket, a user, a laptop." },
    { size: "lg", label: "Large", title: "Onboarding checklist", task: "A form in columns, or a long list to edit." },
    { size: "xl", label: "Extra large", title: "Licence invoice, March", task: "A document read beside its form." },
];

const open = ref(false);
const shown = ref(sizes[1]!);

function show (entry: typeof sizes[number]) {
    shown.value = entry;
    open.value = true;
}
</script>

<template>
  <div class="flex flex-wrap justify-center gap-2">
    <Button
      v-for="entry in sizes"
      :key="entry.size"
      variant="outline"
      @click="show(entry)"
    >
      {{ entry.label }}
    </Button>
  </div>
  <ResponsiveDialog
    v-model:open="open"
    :description="`${shown.label} · Fjord Logistikk AS`"
    :size="shown.size"
    :title="shown.title"
  >
    <p class="text-sm text-muted-foreground">
      {{ shown.task }}
    </p>
    <template #footer="{ close }">
      <Button @click="close">
        Done
      </Button>
    </template>
  </ResponsiveDialog>
</template>
