<script setup lang="ts">
import { computed, ref } from "vue";

import { Label } from "@memento/ui/label";
import { PasswordInput } from "@memento/ui/password-input";

const password = ref("fjord2026");
const confirm = ref("fjord2025");
const mismatch = computed(() => confirm.value !== "" && confirm.value !== password.value);
</script>

<template>
  <form
    class="flex max-w-xs flex-col gap-4"
    @submit.prevent
  >
    <div class="flex flex-col gap-2">
      <Label for="new-password">New password</Label>
      <PasswordInput
        id="new-password"
        v-model="password"
        feedback
        medium-label="Medium: add upper case or make it longer"
        prompt-label="At least 8 characters"
        show-label="Show password"
        strong-label="Strong"
        weak-label="Weak"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="new-password-again">Type it again</Label>
      <PasswordInput
        id="new-password-again"
        v-model="confirm"
        :aria-describedby="mismatch ? 'new-password-again-error' : undefined"
        autocomplete="new-password"
        :invalid="mismatch"
        show-label="Show password"
      />
      <p
        v-if="mismatch"
        id="new-password-again-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        The two passwords are not the same.
      </p>
    </div>
  </form>
</template>
