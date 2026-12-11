<script setup lang="ts">
import { ref } from "vue";

import { Combobox, type ComboboxOption } from "@memento/ui/combobox";
import { Label } from "@memento/ui/label";

const FIRST = ["Ingrid", "Ole", "Kari", "Lars", "Åse", "Nils", "Siri", "Jonas", "Marte", "Håkon"];
const LAST = ["Berg", "Hansen", "Lund"];
const COMPANIES = ["Fjord Logistikk AS", "Nordlys Bygg AS", "Memento IT"];
// Thirty people, each with their company under their name.
const USERS: ComboboxOption[] = FIRST.flatMap((first, i) => LAST.map((last, j) => ({
    value: `${first}.${last}`.toLowerCase(),
    label: `${first} ${last}`,
    description: COMPANIES[(i + j) % COMPANIES.length]
})));

const assignee = ref<string | null>(null);
</script>

<template>
  <div class="flex w-72 max-w-full flex-col gap-2">
    <Label for="combobox-assignee">Assign the ticket to</Label>
    <Combobox
      id="combobox-assignee"
      v-model="assignee"
      empty-message="No one by that name"
      :options="USERS"
      placeholder="Type a name"
    />
    <p class="m-0 text-xs text-muted-foreground">
      {{ assignee ? `Assigned: ${assignee}` : "Nobody yet." }}
    </p>
  </div>
</template>
