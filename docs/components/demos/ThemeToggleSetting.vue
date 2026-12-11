<script setup lang="ts">
import { useTheme } from "@memento/ui";
import { ThemeToggle } from "@memento/ui/theme-toggle";

const { mode } = useTheme();
const WORDS = { system: "Follows your device", light: "Always light", dark: "Always dark" };
</script>

<template>
  <div class="flex max-w-md items-center justify-between gap-4">
    <div>
      <div class="text-sm font-medium">
        Appearance
      </div>
      <p class="mt-1 mb-0 text-xs text-muted-foreground">
        {{ WORDS[mode] }}
      </p>
    </div>
    <ThemeToggle />
  </div>
</template>
