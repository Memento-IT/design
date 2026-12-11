<script setup lang="ts">
import { Label } from "@memento/ui/label";
import { Switch } from "@memento/ui/switch";
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-8 gap-y-4">
    <div class="flex items-center gap-2">
      <Switch id="switch-off" />
      <Label for="switch-off">Off</Label>
    </div>
    <div class="flex items-center gap-2">
      <Switch
        id="switch-on"
        :default-value="true"
      />
      <Label for="switch-on">On</Label>
    </div>
    <div class="flex items-center gap-2">
      <Switch
        id="switch-disabled"
        :default-value="true"
        disabled
      />
      <Label for="switch-disabled">Disabled</Label>
    </div>
  </div>
</template>
