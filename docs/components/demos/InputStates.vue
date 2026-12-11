<script setup lang="ts">
import { ref } from "vue";

import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";

const seats = ref<string | number>(25);
const email = ref("ingrid.berg@");
</script>

<template>
  <div class="grid max-w-2xl gap-5 sm:grid-cols-3">
    <div class="flex flex-col gap-2">
      <Label for="input-seats">Licences</Label>
      <Input
        id="input-seats"
        v-model="seats"
        min="1"
        type="number"
      />
      <p class="m-0 text-xs text-muted-foreground">
        Value: {{ seats }} ({{ typeof seats }})
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="input-email">Email</Label>
      <Input
        id="input-email"
        v-model="email"
        aria-describedby="input-email-error"
        aria-invalid="true"
        type="email"
      />
      <p
        id="input-email-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        Enter a whole address.
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="input-tenant">Tenant</Label>
      <Input
        id="input-tenant"
        default-value="fjordlogistikk.onmicrosoft.com"
        disabled
      />
    </div>
  </div>
</template>
