<script setup lang="ts">
import { Checkbox } from "@memento/ui/checkbox";
import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";
import { Switch } from "@memento/ui/switch";
</script>

<template>
  <div class="flex max-w-sm flex-col gap-5">
    <div class="flex flex-col gap-2">
      <Label for="label-user">Username</Label>
      <Input
        id="label-user"
        default-value="ingrid.berg"
      />
    </div>
    <div class="flex items-center gap-2">
      <Checkbox
        id="label-mfa"
        :default-value="true"
      />
      <Label for="label-mfa">Require two-factor sign-in</Label>
    </div>
    <div class="flex items-center gap-2">
      <Switch
        id="label-backup"
        disabled
      />
      <Label for="label-backup">Nightly backup (set by the company's plan)</Label>
    </div>
  </div>
</template>
