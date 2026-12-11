<script setup lang="ts">
import { Label } from "@memento/ui/label";
import { Textarea } from "@memento/ui/textarea";
</script>

<template>
  <div class="grid gap-6 sm:grid-cols-2">
    <div class="flex flex-col gap-2">
      <Label for="ticket-invalid">Reason for the refund</Label>
      <Textarea
        id="ticket-invalid"
        aria-describedby="ticket-invalid-error"
        aria-invalid="true"
      />
      <p
        id="ticket-invalid-error"
        class="m-0 text-xs text-destructive-foreground"
      >
        Write a reason: the customer sees it.
      </p>
    </div>
    <div class="flex flex-col gap-2">
      <Label for="ticket-disabled">Closing note</Label>
      <Textarea
        id="ticket-disabled"
        default-value="Replaced the router. Closed by Ola."
        disabled
      />
    </div>
  </div>
</template>
