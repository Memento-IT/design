<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { Textarea } from "@memento/ui/textarea";

const note = ref("");
</script>

<template>
  <div class="flex max-w-md flex-col gap-2">
    <Label for="ticket-note">What happened?</Label>
    <Textarea
      id="ticket-note"
      v-model="note"
      placeholder="The VPN drops every hour, since Monday."
    />
    <p class="m-0 text-xs text-muted-foreground">
      The box grows as you type.
    </p>
  </div>
</template>
