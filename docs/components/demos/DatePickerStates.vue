<script setup lang="ts">
import { DatePicker } from "@memento/ui/date-picker";
import { Label } from "@memento/ui/label";
</script>

<template>
  <div class="grid max-w-2xl gap-5 sm:grid-cols-3">
    <div class="flex flex-col gap-2">
      <Label for="date-expiry">Certificate expiry</Label>
      <DatePicker
        id="date-expiry"
        aria-describedby="date-expiry-error"
        date-format="dd/mm/yy"
        :default-value="new Date(2026, 10, 30)"
        invalid
      />
      <p
        id="date-expiry-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        This date has passed.
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="date-created">Tenant created</Label>
      <DatePicker
        id="date-created"
        date-format="dd/mm/yy"
        :default-value="new Date(2019, 2, 4)"
        disabled
      />
    </div>
    <div class="flex flex-col gap-2">
      <Label for="date-since">Since (small)</Label>
      <DatePicker
        id="date-since"
        date-format="dd/mm/yy"
        :default-value="new Date(2026, 11, 1)"
        size="sm"
      />
    </div>
  </div>
</template>
