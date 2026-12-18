<script setup lang="ts">
import { Monogram } from "@memento/ui/monogram";

// The hue an app would take from each name (a hash of it, 0–359), spread round the wheel here.
const COMPANIES = [
    { name: "Fjord Logistikk AS", initials: "FL", hue: 0 },
    { name: "Bergen Bygg AS", initials: "BB", hue: 45 },
    { name: "Nordlys Regnskap AS", initials: "NR", hue: 90 },
    { name: "Vestland Elektro AS", initials: "VE", hue: 135 },
    { name: "Havbris Sjømat AS", initials: "HS", hue: 180 },
    { name: "Tind Arkitekter AS", initials: "TA", hue: 225 },
    { name: "Solberg Tannklinikk AS", initials: "ST", hue: 270 },
    { name: "Lysaker Advokat AS", initials: "LA", hue: 315 }
];
</script>

<template>
  <ul class="m-0 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
    <li
      v-for="company in COMPANIES"
      :key="company.name"
      class="flex items-center gap-2.5"
    >
      <Monogram
        :hue="company.hue"
        :text="company.initials"
      />
      <span class="text-sm">{{ company.name }}</span>
    </li>
  </ul>
</template>
