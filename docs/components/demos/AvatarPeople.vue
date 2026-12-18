<script setup lang="ts">
import { Avatar } from "@memento/ui/avatar";

// Each colour comes from the person's name (hueOf), so it is the same on every page.
const PEOPLE = [
    { name: "Ingrid Berg", role: "Fjord Logistikk AS, office manager" },
    { name: "Ola Dahl", role: "Memento IT, technician" },
    { name: "Kari Nilsen", role: "Berg Regnskap AS, accountant" },
    { name: "Per Arne Lunde", role: "Tind Arkitekter AS, partner" },
    { name: "Siri Moe", role: "Fjord Logistikk AS, warehouse" },
    { name: "Jonas Haugen", role: "Memento IT, technician" }
];
</script>

<template>
  <ul class="m-0 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
    <li
      v-for="person in PEOPLE"
      :key="person.name"
      class="flex items-center gap-2.5"
    >
      <Avatar :name="person.name" />
      <span class="flex flex-col">
        <span class="text-sm font-medium">{{ person.name }}</span>
        <span class="text-xs text-muted-foreground">{{ person.role }}</span>
      </span>
    </li>
  </ul>
</template>
