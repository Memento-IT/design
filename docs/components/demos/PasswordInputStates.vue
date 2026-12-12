<script setup lang="ts">
import { Label } from "@memento/ui/label";
import { PasswordInput } from "@memento/ui/password-input";
</script>

<template>
  <div class="grid max-w-2xl gap-5 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="password-api">Backup service API key</Label>
      <PasswordInput
        id="password-api"
        autocomplete="off"
        default-value="pl_live_8f2c41d07a"
        show-label="Show key"
        size="sm"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="password-disabled">Disabled</Label>
      <PasswordInput
        id="password-disabled"
        default-value="nordlys-backup"
        disabled
        show-label="Show password"
      />
    </div>
  </div>
</template>
