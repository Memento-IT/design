<script setup lang="ts">
import logo from "@memento/ui/logo/mementoit-mark-white-on-blue.svg";
import { Monogram } from "@memento/ui/monogram";
</script>

<template>
  <ul class="m-0 flex list-none flex-col gap-3 p-0">
    <li class="flex items-center gap-2.5">
      <Monogram
        :hue="256"
        :src="logo"
        text="MI"
      />
      <span class="text-sm">Memento IT</span>
    </li>
    <li class="flex items-center gap-2.5">
      <!-- No file at this address: the square shows the initials instead. -->
      <Monogram
        :hue="90"
        src="/logos/nordlys-regnskap.png"
        text="NR"
      />
      <span class="text-sm">Nordlys Regnskap AS</span>
    </li>
  </ul>
</template>
