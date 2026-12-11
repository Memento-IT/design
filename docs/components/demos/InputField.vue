<script setup lang="ts">
import { ref } from "vue";

import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";

const hostname = ref("srv-fjord-01");
</script>

<template>
  <div class="flex max-w-sm flex-col gap-2">
    <Label for="input-hostname">Server name</Label>
    <Input
      id="input-hostname"
      v-model="hostname"
      aria-describedby="input-hostname-hint"
      placeholder="srv-company-01"
    />
    <p
      id="input-hostname-hint"
      class="m-0 text-xs text-muted-foreground"
    >
      Lower case, no spaces. Shown in the backup reports.
    </p>
  </div>
</template>
