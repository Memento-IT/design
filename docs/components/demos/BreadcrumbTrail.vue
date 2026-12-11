<script setup lang="ts">
import { Breadcrumb } from "@memento/ui/breadcrumb";

const crumbs = [
    { label: "Companies", href: "#companies" },
    { label: "Fjord Logistikk AS", href: "#fjord-logistikk" },
    { label: "Servers", href: "#servers" },
    { label: "srv-file-02" }
];
</script>

<template>
  <Breadcrumb :items="crumbs" />
</template>
