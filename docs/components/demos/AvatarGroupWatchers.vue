<script setup lang="ts">
import { Avatar, AvatarGroup } from "@memento/ui/avatar";

const WATCHERS = ["Ingrid Berg", "Ola Dahl", "Kari Nilsen", "Per Arne Lunde", "Siri Moe", "Jonas Haugen"];
</script>

<template>
  <div class="flex items-center gap-3 text-sm">
    <AvatarGroup
      label="Ingrid Berg, Ola Dahl, Kari Nilsen and 3 more"
      :max="3"
    >
      <Avatar
        v-for="name in WATCHERS"
        :key="name"
        :name="name"
      />
    </AvatarGroup>
    <span class="text-muted-foreground">watch this ticket</span>
  </div>
</template>
