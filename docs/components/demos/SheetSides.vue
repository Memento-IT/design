<script setup lang="ts">
import { Button } from "@memento/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@memento/ui/sheet";

const SIDES = ["left", "right", "top", "bottom"] as const;
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <Sheet
      v-for="side in SIDES"
      :key="side"
    >
      <SheetTrigger as-child>
        <Button
          class="capitalize"
          variant="outline"
        >
          {{ side }}
        </Button>
      </SheetTrigger>
      <SheetContent :side="side">
        <SheetHeader>
          <SheetTitle>From the {{ side }}</SheetTitle>
          <SheetDescription>Escape, the ✕ or a press outside closes it.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  </div>
</template>
