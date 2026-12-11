<script setup lang="ts">
import { ThemeToggle } from "@memento/ui/theme-toggle";
import { useTheme } from "@memento/ui";
import { Button } from "@memento/ui/button";
import { StatusDot } from "@memento/ui/status-dot";

const { mode } = useTheme();
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <ThemeToggle />
      <span class="text-sm text-muted-foreground">Chosen: <code class="font-mono text-foreground">{{ mode }}</code></span>
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <div class="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <span class="text-xs text-muted-foreground">Follows the page</span>
        <span class="flex items-center gap-2 text-sm"><StatusDot
          decorative
          status="running"
        />Backing up</span>
        <Button class="w-fit">
          Save
        </Button>
      </div>
      <div class="light flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-foreground">
        <span class="text-xs text-muted-foreground">Pinned light</span>
        <span class="flex items-center gap-2 text-sm"><StatusDot
          decorative
          status="running"
        />Backing up</span>
        <Button class="w-fit">
          Save
        </Button>
      </div>
    </div>
  </div>
</template>
