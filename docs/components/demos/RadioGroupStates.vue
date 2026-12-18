<script setup lang="ts">
import { ref } from "vue";

import { Field } from "@memento/ui/field";
import { RadioGroup, type RadioOption } from "@memento/ui/radio-group";

const device = ref("laptop");
const DEVICES: RadioOption[] = [
    { value: "laptop", label: "Laptop" },
    { value: "desktop", label: "Desktop" },
    { value: "tablet", label: "Tablet", disabled: true }
];
const licence = ref<string>();
const LICENCES: RadioOption[] = [
    { value: "basic", label: "Business Basic" },
    { value: "standard", label: "Business Standard" }
];
</script>

<template>
  <div class="flex flex-col gap-6">
    <Field
      id="radio-device"
      v-slot="{ labelId }"
      label="New device for Ingrid Berg"
    >
      <RadioGroup
        v-model="device"
        :aria-labelledby="labelId"
        :options="DEVICES"
        orientation="horizontal"
      />
    </Field>
    <Field
      id="radio-licence"
      v-slot="{ labelId, describedBy, invalid, required }"
      error="Pick a licence for the new user."
      label="Microsoft 365 licence"
      required
    >
      <RadioGroup
        v-model="licence"
        :aria-describedby="describedBy"
        :aria-labelledby="labelId"
        :invalid="invalid"
        :options="LICENCES"
        :required="required"
      />
    </Field>
  </div>
</template>
