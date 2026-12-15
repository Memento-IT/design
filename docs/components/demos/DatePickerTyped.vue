<script setup lang="ts">
import { ref } from "vue";

import { DatePicker } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";

const renewal = ref<Date | null>(new Date(2027, 1, 1));
const wrong = ref(false);
</script>

<template>
  <div class="flex w-64 max-w-full flex-col gap-2">
    <Label for="date-typed">Licence renewal</Label>
    <DatePicker
      id="date-typed"
      v-model="renewal"
      v-model:invalid="wrong"
      :aria-describedby="wrong ? 'date-typed-error' : undefined"
      date-format="dd/mm/yy"
      placeholder="dd/mm/yyyy"
    />
    <p
      v-if="wrong"
      id="date-typed-error"
      class="m-0 text-xs text-destructive-foreground"
    >
      That date does not exist. Type it as day/month/year.
    </p>
    <p
      v-else
      class="m-0 text-xs text-muted-foreground"
    >
      Try 31/02/2027.
    </p>
  </div>
</template>
