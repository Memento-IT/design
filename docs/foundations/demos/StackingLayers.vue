<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@memento/ui/dialog";
import { DropdownMenu, type DropdownMenuEntry } from "@memento/ui/dropdown-menu";
import { Label } from "@memento/ui/label";
import { Select } from "@memento/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@memento/ui/tooltip";

/** A dialog with a select, a menu and a tooltip in it: each opens above the dialog it came from. */
const plan = ref("nightly");
const OPTIONS = [
    { value: "hourly", label: "Every hour" },
    { value: "nightly", label: "Every night" },
    { value: "weekly", label: "Every week" }
];
const MENU: DropdownMenuEntry[] = [
    { label: "Run a backup now", select: () => {} },
    { label: "Show the last report", select: () => {} },
    { separator: true },
    { label: "Pause backups", variant: "destructive", select: () => {} }
];
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button variant="outline">
        Open a dialog
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Backup schedule</DialogTitle>
        <DialogDescription>Fjord Logistikk AS · file server</DialogDescription>
      </DialogHeader>
      <div class="flex flex-col gap-2">
        <Label for="stacking-plan">How often</Label>
        <Select
          id="stacking-plan"
          v-model="plan"
          class="w-full"
          :options="OPTIONS"
        />
      </div>
      <DialogFooter class="sm:justify-between">
        <DropdownMenu
          align="start"
          :items="MENU"
        >
          <Button variant="ghost">
            More
          </Button>
        </DropdownMenu>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button>Save</Button>
          </TooltipTrigger>
          <TooltipContent>Applies from tonight</TooltipContent>
        </Tooltip>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
