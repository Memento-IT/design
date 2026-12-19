<script setup lang="ts">
import { ChevronDown } from "lucide-vue-next";
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/**
 * The browser's own `<select>`, drawn like Input: for plain lists of options (filters, a field's
 * enum) where the phone's native picker, an empty "All" option and form semantics matter more
 * than a custom list (use Select for that). `v-model` and every attribute go to the `<select>`.
 */
defineOptions({ inheritAttrs: false });
const model = defineModel<string | number | null>();
const props = withDefaults(defineProps<{
    /** Marks the value as wrong: `aria-invalid`, which draws the red edge. */
    invalid?: boolean
    /** `sm` is 28px (a toolbar's filter), `default` 32px; 44px on a touch screen either way. */
    size?: "sm" | "default"
    class?: HTMLAttributes["class"]
}>(), { size: "default" });
</script>

<template>
  <div
    :class="cn('relative w-fit has-[select:disabled]:opacity-50', props.class)"
    data-slot="native-select-wrapper"
  >
    <select
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="invalid || undefined"
      class="w-full min-w-0 cursor-pointer appearance-none rounded-lg border border-input bg-card py-1 pr-8 pl-3 text-base text-foreground shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-destructive/20 pointer-coarse:min-h-11 md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40 [&>option]:bg-popover [&>option]:text-popover-foreground"
      :class="size === 'sm' ? 'h-8' : 'h-9'"
      :data-size="size"
      data-slot="native-select"
    >
      <slot />
    </select>
    <ChevronDown
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
  </div>
</template>
