<script setup lang="ts">
import { SearchInput } from "@memento/ui/search-input";
</script>

<template>
  <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <SearchInput
      aria-label="Search tickets"
      default-value="printer"
      loading
      placeholder="Search tickets"
    />
    <SearchInput
      aria-label="Search users"
      placeholder="Search users"
      size="sm"
    />
    <SearchInput
      aria-label="Search licences"
      disabled
      placeholder="Search licences"
    />
  </div>
</template>
