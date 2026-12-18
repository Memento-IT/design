<script setup lang="ts">
import { ref } from "vue";
import { Pagination } from "@memento/ui/pagination";

const page = ref(6);
</script>

<template>
  <Pagination
    v-model:page="page"
    label="Tickets, pages"
    size="sm"
    :total="214"
  />
</template>
