<script setup lang="ts">
import { Breadcrumb } from "@memento/ui/breadcrumb";

/** On a phone only the current page stays: the steps above it hide below `md`. */
const crumbs = [
    { label: "Companies", href: "#companies", class: "max-md:hidden" },
    { label: "Fjord Logistikk AS", href: "#fjord-logistikk", class: "max-md:hidden" },
    { label: "A very long ticket title that has to give way on a narrow screen", class: "min-w-0" }
];
</script>

<template>
  <div class="max-w-md">
    <Breadcrumb
      :items="crumbs"
      list-class="flex-nowrap"
      separator-class="max-md:hidden"
    />
  </div>
</template>
