<script setup lang="ts">
import { ref } from "vue";

import { Checkbox } from "@memento/ui/checkbox";
import { Label } from "@memento/ui/label";

const notify = ref(true);
const weekly = ref(false);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2">
      <Checkbox
        id="cb-notify"
        v-model="notify"
      />
      <Label for="cb-notify">Email me when a backup fails</Label>
    </div>
    <div class="flex items-center gap-2">
      <Checkbox
        id="cb-weekly"
        v-model="weekly"
      />
      <Label for="cb-weekly">Send a weekly report</Label>
    </div>
    <div class="flex items-center gap-2">
      <Checkbox
        id="cb-locked"
        disabled
        :model-value="true"
      />
      <Label for="cb-locked">Multi-factor sign-in (required by the company)</Label>
    </div>
  </div>
</template>
