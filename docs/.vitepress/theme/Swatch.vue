<script setup lang="ts">
import { Check, Copy } from "lucide-vue-next";
import { ref } from "vue";

/**
 * A colour: its patch, its name, what it is for, and its codes, each copied with a click (a
 * designer pasting into a slide, a developer into CSS).
 */
const props = defineProps<{
    /** Any CSS colour: a hex from the profile, or `var(--primary)`. */
    color: string
    name: string
    /** Codes, each labelled: [{ label: "HEX", value: "#005CB9" }]. */
    values?: Array<{ label: string; value: string }>
    use?: string
}>();

const copied = ref<string | null>(null);

async function copy (value: string) {
    try {
        await navigator.clipboard.writeText(value);
        copied.value = value;
        setTimeout(() => { if (copied.value === value) copied.value = null; }, 1400);
    } catch {
        // No clipboard (an old browser, a page not on https): the value is on screen to select.
    }
}
</script>

<template>
  <div class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
    <div
      class="h-16 border-b border-border"
      :style="{ background: props.color }"
    />
    <div class="flex flex-col gap-1 p-3">
      <span class="text-sm font-medium text-foreground">{{ name }}</span>
      <span
        v-if="use"
        class="text-xs leading-snug text-muted-foreground"
      >{{ use }}</span>
      <div
        v-if="values?.length"
        class="mt-1.5 flex flex-col gap-0.5"
      >
        <div
          v-for="code in values"
          :key="code.label + code.value"
          class="flex items-center gap-1.5"
        >
          <span class="w-9 shrink-0 text-2xs font-medium text-muted-foreground">{{ code.label }}</span>
          <button
            class="group -mx-1.5 flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            title="Copy"
            type="button"
            @click="copy(code.value)"
          >
            <span class="sr-only">Copy {{ code.label }}</span>
            <code class="truncate font-mono text-xs text-foreground">{{ code.value }}</code>
            <Check
              v-if="copied === code.value"
              aria-hidden="true"
              class="size-3.5 shrink-0 text-muted-foreground"
            />
            <Copy
              v-else
              aria-hidden="true"
              class="size-3.5 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
