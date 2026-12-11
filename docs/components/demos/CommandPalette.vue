<script setup lang="ts">
import { Building2, HardDrive, Laptop, Search } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Command, type CommandGroup } from "@memento/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@memento/ui/dialog";

const open = ref(false);
const opened = ref("");
const go = (page: string) => () => {
    opened.value = page;
    open.value = false;
};

const groups: CommandGroup[] = [
    {
        heading: "Pages",
        options: [
            { value: "companies", label: "Companies", icon: Building2, select: go("Companies") },
            { value: "laptops", label: "Laptops", icon: Laptop, select: go("Laptops") },
            { value: "servers", label: "Servers", icon: HardDrive, select: go("Servers") }
        ]
    }
];
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      variant="outline"
      @click="open = true"
    >
      <Search aria-hidden="true" /> Open the palette
    </Button>
    <span
      v-if="opened"
      class="text-sm text-muted-foreground"
    >Opened: {{ opened }}</span>
    <Dialog v-model:open="open">
      <DialogContent
        class="gap-0 overflow-hidden p-0"
        :show-close-button="false"
      >
        <DialogTitle class="sr-only">
          Go to a page
        </DialogTitle>
        <DialogDescription class="sr-only">
          Type to filter, arrow keys to move, Enter to open.
        </DialogDescription>
        <Command
          filter
          :groups="groups"
          input-label="Go to a page"
          list-label="Pages"
          placeholder="Go to…"
        >
          <template #empty>
            Nothing matches.
          </template>
        </Command>
      </DialogContent>
    </Dialog>
  </div>
</template>
