<script setup lang="ts">
import { ChevronDown } from "lucide-vue-next";
import { computed, ref } from "vue";

import { Button } from "@memento/ui/button";
import { DropdownMenu, type DropdownMenuEntry } from "@memento/ui/dropdown-menu";

const sort = ref("name");
const showRetired = ref(false);
const showOffline = ref(true);

const items = computed<DropdownMenuEntry[]>(() => [
    { type: "label", label: "Sort by" },
    {
        type: "radio",
        value: sort.value,
        options: [
            { value: "name", label: "Name" },
            { value: "company", label: "Company" },
            { value: "last-backup", label: "Last backup" }
        ],
        onUpdate: (v: string) => (sort.value = v)
    },
    { separator: true },
    { type: "label", label: "Show" },
    { type: "checkbox", label: "Offline servers", checked: showOffline.value, onUpdate: v => (showOffline.value = v), keepOpen: true },
    { type: "checkbox", label: "Retired servers", checked: showRetired.value, onUpdate: v => (showRetired.value = v), keepOpen: true }
]);
</script>

<template>
  <DropdownMenu
    align="start"
    content-class="w-52"
    :items="items"
  >
    <Button variant="outline">
      View <ChevronDown aria-hidden="true" />
    </Button>
  </DropdownMenu>
</template>
