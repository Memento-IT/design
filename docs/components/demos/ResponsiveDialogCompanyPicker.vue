<script setup lang="ts">
import { Check } from "lucide-vue-next";

import { ListRow } from "@memento/ui/list-row";

// A panel pushed over the form: it picks, and the form takes it back.
defineProps<{ companies: string[]; picked: string }>();
const emit = defineEmits<{ pick: [company: string] }>();
</script>

<template>
  <ul
    aria-label="Companies"
    class="m-0 flex list-none flex-col p-0"
  >
    <li
      v-for="company in companies"
      :key="company"
    >
      <ListRow
        :aria-pressed="company === picked"
        as="button"
        :monogram="company.slice(0, 2)"
        :title="company"
        type="button"
        @click="emit('pick', company)"
      >
        <template #trailing>
          <Check
            v-if="company === picked"
            aria-hidden="true"
            class="size-4 text-link"
          />
        </template>
      </ListRow>
    </li>
  </ul>
</template>
