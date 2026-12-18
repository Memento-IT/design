<script setup lang="ts">
import { computed, ref } from "vue";

import { SearchInput } from "@memento/ui/search-input";

const query = ref("");
const SERVERS = ["fs01.fjord.local", "dc01.fjord.local", "backup01.fjord.local", "print01.fjord.local", "sql01.fjord.local"];
const found = computed(() => SERVERS.filter(name => name.includes(query.value.trim().toLowerCase())));
</script>

<template>
  <div class="flex max-w-sm flex-col gap-3">
    <SearchInput
      v-model="query"
      aria-label="Search servers"
      placeholder="Search servers"
    />
    <ul class="rows m-0 list-none p-0 text-sm">
      <li
        v-for="name in found"
        :key="name"
        class="py-2"
      >
        {{ name }}
      </li>
    </ul>
    <p
      class="m-0 text-xs text-muted-foreground"
      role="status"
    >
      {{ found.length === 1 ? "1 server" : `${found.length} servers` }}
    </p>
  </div>
</template>
