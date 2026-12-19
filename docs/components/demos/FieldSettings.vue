<script setup lang="ts">
import { ref } from "vue";

import { Field } from "@memento/ui/field";
import { Select, type SelectOption } from "@memento/ui/select";
import { Switch } from "@memento/ui/switch";

const backups = ref(true);
const keep = ref("30");
const KEEP: SelectOption[] = [
    { value: "7", label: "7 days" },
    { value: "30", label: "30 days" },
    { value: "90", label: "90 days" },
    { value: "365", label: "A year" }
];
</script>

<template>
  <div class="max-w-2xl divide-y divide-border rounded-xl border border-border bg-card px-4">
    <Field
      id="field-backups"
      v-slot="{ id, describedBy }"
      class="py-3.5"
      hint="Copy every server to the offsite store at 02:00."
      label="Nightly backups"
      orientation="horizontal"
    >
      <!-- A switch sits at the row's end once there are two columns, level with the label. -->
      <div class="flex @xl:h-9 @xl:items-center @xl:justify-end">
        <Switch
          :id="id"
          v-model="backups"
          :aria-describedby="describedBy"
        />
      </div>
    </Field>
    <Field
      id="field-keep"
      v-slot="{ id, describedBy, invalid }"
      class="py-3.5"
      hint="Older copies are deleted after this."
      label="Keep backups for"
      orientation="horizontal"
    >
      <Select
        :id="id"
        v-model="keep"
        :aria-describedby="describedBy"
        class="w-full"
        :invalid="invalid"
        :options="KEEP"
      />
    </Field>
  </div>
</template>
