<script setup lang="ts">
import { ref } from "vue";

import { Field } from "@memento/ui/field";
import { Input } from "@memento/ui/input";

const hostname = ref("srv-fjord-01");
const owner = ref("");
</script>

<template>
  <div class="flex max-w-sm flex-col gap-5">
    <Field
      id="field-hostname"
      v-slot="{ id, describedBy, invalid, required }"
      hint="Lower case, no spaces. Shown in the backup reports."
      label="Server name"
      required
    >
      <Input
        :id="id"
        v-model="hostname"
        :aria-describedby="describedBy"
        :invalid="invalid"
        placeholder="srv-company-01"
        :required="required"
      />
    </Field>
    <Field
      id="field-owner"
      v-slot="{ id, describedBy, invalid }"
      label="Contact person"
    >
      <Input
        :id="id"
        v-model="owner"
        :aria-describedby="describedBy"
        autocomplete="off"
        :invalid="invalid"
        placeholder="Ingrid Berg"
      />
    </Field>
  </div>
</template>
