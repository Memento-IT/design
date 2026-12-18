<script setup lang="ts">
import { ref } from "vue";

import { Field } from "@memento/ui/field";
import { RadioGroup, type RadioOption } from "@memento/ui/radio-group";

const schedule = ref("nightly");
const SCHEDULES: RadioOption[] = [
    { value: "nightly", label: "Every night", description: "At 02:00, when nobody is working." },
    { value: "weekly", label: "Every week", description: "Sunday night. Less storage, older copies." },
    { value: "hourly", label: "Every hour", description: "For the database server. Uses the most storage." }
];
</script>

<template>
  <div class="max-w-md">
    <Field
      id="radio-schedule"
      v-slot="{ labelId, describedBy }"
      label="Backup schedule"
    >
      <RadioGroup
        v-model="schedule"
        :aria-describedby="describedBy"
        :aria-labelledby="labelId"
        name="schedule"
        :options="SCHEDULES"
      />
    </Field>
  </div>
</template>
