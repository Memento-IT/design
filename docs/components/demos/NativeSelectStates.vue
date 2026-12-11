<script setup lang="ts">
import { Label } from "@memento/ui/label";
import { NativeSelect } from "@memento/ui/native-select";
</script>

<template>
  <div class="flex flex-wrap gap-6">
    <div class="flex flex-col gap-2">
      <Label for="native-os">Operating system</Label>
      <NativeSelect
        id="native-os"
        aria-describedby="native-os-error"
        aria-invalid="true"
      >
        <option value="">
          Pick one
        </option>
        <option>Windows 11</option>
        <option>macOS 15</option>
        <option>Ubuntu 24.04</option>
      </NativeSelect>
      <p
        id="native-os-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        Pick the laptop's system.
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="native-plan">Plan</Label>
      <NativeSelect
        id="native-plan"
        disabled
      >
        <option>Business Standard</option>
      </NativeSelect>
    </div>
  </div>
</template>
