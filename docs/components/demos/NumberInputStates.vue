<script setup lang="ts">
import { Label } from "@memento/ui/label";
import { NumberInput } from "@memento/ui/number-input";
</script>

<template>
  <div class="grid max-w-2xl gap-5 sm:grid-cols-3">
    <div class="flex flex-col gap-2">
      <Label for="number-port">IMAP port</Label>
      <NumberInput
        id="number-port"
        aria-describedby="number-port-error"
        :default-value="99999"
        invalid
        :max-fraction-digits="0"
        :use-grouping="false"
      />
      <p
        id="number-port-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        A port is a number up to 65535.
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="number-small">Small</Label>
      <NumberInput
        id="number-small"
        :default-value="12"
        size="sm"
        suffix=" GB"
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="number-disabled">Disabled</Label>
      <NumberInput
        id="number-disabled"
        :default-value="3"
        disabled
        show-buttons
      />
    </div>
  </div>
</template>
