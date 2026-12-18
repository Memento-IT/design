<script setup lang="ts">
import { computed, ref } from "vue";

import { Field } from "@memento/ui/field";
import { Input } from "@memento/ui/input";

const email = ref("ingrid.berg@");
const error = computed(() => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value) ? undefined : "Enter a whole address, such as ingrid.berg@fjordlogistikk.no."));
</script>

<template>
  <div class="max-w-sm">
    <Field
      id="field-email"
      v-slot="{ id, describedBy, invalid }"
      :error="error"
      hint="Where the licence invoices go."
      label="Billing email"
    >
      <Input
        :id="id"
        v-model="email"
        :aria-describedby="describedBy"
        :invalid="invalid"
        type="email"
      />
    </Field>
  </div>
</template>
