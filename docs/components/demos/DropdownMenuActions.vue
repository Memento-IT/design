<script setup lang="ts">
import { Copy, Download, Ellipsis, ExternalLink, Pencil, Trash2 } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { DropdownMenu, type DropdownMenuEntry } from "@memento/ui/dropdown-menu";

const last = ref("");
const run = (what: string) => () => (last.value = what);

const items: DropdownMenuEntry[] = [
    { type: "label", label: "srv-file-02" },
    { label: "Rename", icon: Pencil, shortcut: "R", select: run("Rename") },
    { label: "Copy the IP address", icon: Copy, select: run("Copy the IP address") },
    { label: "Download the log", icon: Download, select: run("Download the log") },
    { label: "Open in the portal", icon: ExternalLink, href: "#portal", target: "_self" },
    { separator: true },
    { label: "Retire", disabled: true, select: run("Retire") },
    { label: "Delete", icon: Trash2, variant: "destructive", select: run("Delete") }
];
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <DropdownMenu
      align="end"
      content-class="w-56"
      :items="items"
    >
      <Button
        aria-label="More actions for srv-file-02"
        size="icon"
        variant="outline"
      >
        <Ellipsis aria-hidden="true" />
      </Button>
    </DropdownMenu>
    <span
      v-if="last"
      class="text-sm text-muted-foreground"
    >Picked: {{ last }}</span>
  </div>
</template>
