<script setup lang="ts">
import { Building2, HardDrive, Laptop, Plus, Ticket } from "lucide-vue-next";
import { ref } from "vue";

import { Command, type CommandGroup } from "@memento/ui/command";

const picked = ref("Nothing yet");
const pick = (what: string) => () => (picked.value = what);

const groups: CommandGroup[] = [
    {
        heading: "Actions",
        options: [
            { value: "new-ticket", label: "New ticket", icon: Plus, shortcut: ["N"], select: pick("New ticket") },
            { value: "new-user", label: "Add a user", icon: Plus, keywords: "person account", select: pick("Add a user") }
        ]
    },
    {
        heading: "Pages",
        options: [
            { value: "companies", label: "Companies", icon: Building2, shortcut: "G C", select: pick("Companies") },
            { value: "laptops", label: "Laptops", icon: Laptop, keywords: "devices pc", shortcut: "G L", select: pick("Laptops") },
            { value: "servers", label: "Servers", icon: HardDrive, shortcut: "G S", select: pick("Servers") },
            { value: "tickets", label: "Tickets", icon: Ticket, shortcut: "G T", select: pick("Tickets") },
            { value: "archive", label: "Archive", disabled: true, select: pick("Archive") }
        ]
    }
];
</script>

<template>
  <div class="flex flex-col gap-3">
    <Command
      class="max-w-md border border-border shadow-md"
      filter
      :groups="groups"
      input-label="Search pages and actions"
      list-label="Pages and actions"
      placeholder="Type a command or search…"
    >
      <template #empty>
        Nothing matches.
      </template>
    </Command>
    <p class="m-0 text-xs text-muted-foreground">
      Last run: {{ picked }}
    </p>
  </div>
</template>
