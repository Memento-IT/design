<script setup lang="ts">
import { Kbd, KbdGroup } from "@memento/ui/kbd";
</script>

<template>
  <div class="flex flex-col gap-3 text-sm">
    <p class="m-0 flex flex-wrap items-center gap-2">
      Open the search with
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      or <Kbd>/</Kbd>
    </p>
    <p class="m-0 flex flex-wrap items-center gap-2">
      Move with <Kbd>↑</Kbd> <Kbd>↓</Kbd> and open with <Kbd>Enter</Kbd>
    </p>
    <p class="m-0 flex flex-wrap items-center gap-2">
      Go to tickets
      <KbdGroup>
        <Kbd>G</Kbd>
        <span class="text-muted-foreground">then</span>
        <Kbd>T</Kbd>
      </KbdGroup>
    </p>
  </div>
</template>
