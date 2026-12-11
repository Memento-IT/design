<script setup lang="ts">
import { data } from "../tokens.data";

/** Every colour token, drawn in each theme (`light` / `dark` pin a cell to one), with its values. */
</script>

<template>
  <!-- Scrolls sideways on a phone: focusable, so the keyboard can scroll it too. -->
  <div
    aria-label="Colour tokens"
    class="overflow-x-auto"
    role="region"
    tabindex="0"
  >
    <table class="w-full min-w-[40rem] border-collapse text-sm">
      <thead>
        <tr class="text-left text-xs text-muted-foreground">
          <th class="py-2 pr-4 font-medium">
            Token
          </th>
          <th class="py-2 pr-4 font-medium">
            Light
          </th>
          <th class="py-2 font-medium">
            Dark
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="t in data.colours"
          :key="t.name"
          class="border-t border-border"
        >
          <td class="py-2 pr-4 align-middle">
            <code class="font-mono text-xs">{{ t.name }}</code>
          </td>
          <td class="py-2 pr-4">
            <span class="flex items-center gap-2">
              <span class="light inline-flex shrink-0 rounded-md bg-background p-1 ring-1 ring-border">
                <span
                  class="size-6 rounded-sm ring-1 ring-border"
                  :style="{ background: `var(${t.name})` }"
                />
              </span>
              <code class="font-mono text-2xs text-muted-foreground">{{ t.light }}</code>
            </span>
          </td>
          <td class="py-2">
            <span
              v-if="t.dark"
              class="flex items-center gap-2"
            >
              <span class="dark inline-flex shrink-0 rounded-md bg-background p-1 ring-1 ring-border">
                <span
                  class="size-6 rounded-sm ring-1 ring-border"
                  :style="{ background: `var(${t.name})` }"
                />
              </span>
              <code class="font-mono text-2xs text-muted-foreground">{{ t.dark }}</code>
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
