<script setup lang="ts">
import { Download } from "lucide-vue-next";

import horizontalBlue from "@memento/ui/logo/mementoit-horizontal-blue.svg";
import horizontalWhite from "@memento/ui/logo/mementoit-horizontal-white.svg";
import markBlue from "@memento/ui/logo/mementoit-mark-blue.svg";
import markWhite from "@memento/ui/logo/mementoit-mark-white.svg";

/**
 * The four logos, each on the ground it is made for: the blue on white or a light ground, the white
 * on a dark one. `light` and `dark` pin a panel to that theme, whatever the page's.
 */
const LOGOS = [
    { name: "Horizontal, blue", use: "On white and light grounds. The default.", src: horizontalBlue, file: "mementoit-horizontal-blue.svg", ground: "light", wide: true },
    { name: "Horizontal, white", use: "On dark grounds and photos dark enough to read it.", src: horizontalWhite, file: "mementoit-horizontal-white.svg", ground: "dark", wide: true },
    { name: "Mark, blue", use: "Where the name is already said, or there is no room: an icon, an avatar.", src: markBlue, file: "mementoit-mark-blue.svg", ground: "light", wide: false },
    { name: "Mark, white", use: "The mark on a dark ground.", src: markWhite, file: "mementoit-mark-white.svg", ground: "dark", wide: false }
];
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div
      v-for="logo in LOGOS"
      :key="logo.file"
      class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div
        class="flex h-40 items-center justify-center bg-background px-8"
        :class="logo.ground"
      >
        <img
          :alt="`Memento IT logo, ${logo.name.toLowerCase()}`"
          :class="logo.wide ? 'h-12 w-auto max-w-full' : 'h-16 w-auto'"
          :src="logo.src"
        >
      </div>
      <div class="flex items-start justify-between gap-3 border-t border-border p-3">
        <div class="min-w-0">
          <div class="text-sm font-medium">
            {{ logo.name }}
          </div>
          <div class="text-xs text-muted-foreground">
            {{ logo.use }}
          </div>
        </div>
        <a
          :aria-label="`Download ${logo.file}`"
          class="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-input bg-card px-2.5 text-xs font-medium text-foreground no-underline shadow-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          :download="logo.file"
          :href="logo.src"
        >
          <Download
            aria-hidden="true"
            class="size-3.5"
          /> SVG
        </a>
      </div>
    </div>
  </div>
</template>
