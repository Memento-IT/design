<script setup lang="ts">
import logo from "@memento/ui/logo/mementoit-mark-white-on-blue.svg";
import { Monogram } from "@memento/ui/monogram";
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2">
      <Monogram
        :hue="0"
        text="FL"
      />
      <Monogram
        :hue="45"
        text="BB"
      />
      <Monogram
        :src="logo"
        text="MI"
      />
      <span class="ml-2 text-xs text-muted-foreground">In a list's row</span>
    </div>
    <div class="flex items-center gap-2">
      <Monogram
        :hue="0"
        size="sm"
        text="FL"
      />
      <Monogram
        :hue="45"
        size="sm"
        text="BB"
      />
      <Monogram
        size="sm"
        :src="logo"
        text="MI"
      />
      <span class="ml-2 text-xs text-muted-foreground">In a menu or a picker</span>
    </div>
  </div>
</template>
