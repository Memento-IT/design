<script setup lang="ts">
/** The sizes the kit uses, largest first, each with where it goes. */
const SIZES = [
    { cls: "text-xl font-semibold", name: "Page title", size: "20 px, semibold", sample: "Fjord Logistikk AS", token: "text-xl" },
    { cls: "text-lg font-medium", name: "Empty state title", size: "18 px, medium", sample: "No tickets yet", token: "text-lg" },
    { cls: "text-base font-semibold", name: "Section heading", size: "16 px, semibold", sample: "Backups", token: "text-base" },
    { cls: "text-sm", name: "Body, on a desktop", size: "14 px, regular (15 px on a phone)", sample: "The nightly backup of the file server finished at 02:14.", token: "text-sm" },
    { cls: "text-sm font-medium", name: "Labels, buttons, a row's title", size: "14 px, medium", sample: "Restart the server", token: "text-sm font-medium" },
    { cls: "text-xs text-muted-foreground", name: "Meta line, captions", size: "12 px", sample: "Updated 4 minutes ago · Ingrid Berg", token: "text-xs" },
    { cls: "text-2xs text-muted-foreground", name: "Badges, a property's label", size: "11 px", sample: "Licence expires", token: "text-2xs" },
    { cls: "text-3xs text-muted-foreground", name: "The smallest metadata", size: "10 px", sample: "v0.1.0", token: "text-3xs" },
    { cls: "font-mono text-xs text-muted-foreground", name: "Numbers, times, ids", size: "12 px, monospace, figures aligned", sample: "02:14:07 · 1 024 GB · #4821", token: "font-mono" }
];
</script>

<template>
  <ul class="rows m-0 list-none p-0">
    <li
      v-for="s in SIZES"
      :key="s.name"
      class="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6"
    >
      <span class="w-52 shrink-0">
        <span class="block text-xs font-medium">{{ s.name }}</span>
        <span class="block text-2xs text-muted-foreground">{{ s.size }}</span>
      </span>
      <span
        class="min-w-0 flex-1 truncate"
        :class="s.cls"
      >{{ s.sample }}</span>
    </li>
  </ul>
</template>
