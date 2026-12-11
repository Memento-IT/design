<script setup lang="ts">
import { ref } from "vue";

import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";
import { PasswordInput } from "@memento/ui/password-input";

const email = ref("ingrid.berg@fjordlogistikk.no");
const password = ref("");
</script>

<template>
  <form
    class="flex max-w-xs flex-col gap-4"
    @submit.prevent
  >
    <div class="flex flex-col gap-2">
      <Label for="signin-email">Email</Label>
      <Input
        id="signin-email"
        v-model="email"
        autocomplete="username"
        type="email"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="signin-password">Password</Label>
      <PasswordInput
        id="signin-password"
        v-model="password"
        show-label="Show password"
      />
    </div>
  </form>
</template>
