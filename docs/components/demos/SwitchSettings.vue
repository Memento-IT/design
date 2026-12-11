<script setup lang="ts">
import { ref } from "vue";

import { Label } from "@memento/ui/label";
import { Switch } from "@memento/ui/switch";

const backups = ref(true);
const alerts = ref(false);
</script>

<template>
  <div class="flex max-w-md flex-col gap-4">
    <div class="flex items-center justify-between gap-4">
      <div>
        <Label for="switch-backups">Nightly backups</Label>
        <p class="mt-1 mb-0 text-xs text-muted-foreground">
          Copy every server to the offsite store at 02:00.
        </p>
      </div>
      <Switch
        id="switch-backups"
        v-model="backups"
      />
    </div>
    <div class="flex items-center justify-between gap-4">
      <div>
        <Label for="switch-alerts">Text me when a backup fails</Label>
        <p class="mt-1 mb-0 text-xs text-muted-foreground">
          To the phone number on your profile.
        </p>
      </div>
      <Switch
        id="switch-alerts"
        v-model="alerts"
      />
    </div>
  </div>
</template>
