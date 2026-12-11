<script setup lang="ts">
import { X } from "lucide-vue-next";

import horizontalBlue from "@memento/ui/logo/mementoit-horizontal-blue.svg";
import markBlue from "@memento/ui/logo/mementoit-mark-blue.svg";
</script>

<template>
  <!-- Three ways to spoil the logo, drawn so the reader recognises them. -->
  <div class="grid gap-4 sm:grid-cols-3">
    <figure class="m-0 flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div class="light flex h-28 items-center justify-center overflow-hidden bg-background px-6">
        <img
          alt=""
          class="h-8 w-auto"
          :src="horizontalBlue"
          style="transform: scaleX(1.45)"
        >
      </div>
      <figcaption class="flex items-center gap-1.5 border-t border-border p-3 text-sm">
        <X
          aria-hidden="true"
          class="size-4 text-destructive"
        /> Stretched
      </figcaption>
    </figure>
    <figure class="m-0 flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div class="light flex h-28 items-center justify-center overflow-hidden bg-background px-6">
        <img
          alt=""
          class="h-8 w-auto"
          :src="horizontalBlue"
          style="filter: hue-rotate(150deg)"
        >
      </div>
      <figcaption class="flex items-center gap-1.5 border-t border-border p-3 text-sm">
        <X
          aria-hidden="true"
          class="size-4 text-destructive"
        /> Recoloured
      </figcaption>
    </figure>
    <figure class="m-0 flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div class="light flex h-28 items-center justify-center gap-2 overflow-hidden bg-background px-6">
        <img
          alt=""
          class="size-8"
          :src="markBlue"
        >
        <span
          aria-hidden="true"
          class="font-serif text-xl text-primary italic"
        >Memento IT</span>
      </div>
      <figcaption class="flex items-center gap-1.5 border-t border-border p-3 text-sm">
        <X
          aria-hidden="true"
          class="size-4 text-destructive"
        /> Redrawn, in another font
      </figcaption>
    </figure>
  </div>
</template>
