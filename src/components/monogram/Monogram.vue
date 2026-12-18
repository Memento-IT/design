<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, ref, watch } from "vue";
import { cn } from "../../lib/utils";

/**
 * The square that stands for a thing at the start of its row: its own icon (`src`) when it has
 * one, else its initials (the first two letters of `text`, upper case) on the tint of `hue`
 * (`.monogram` in theme.css; any hue 0–360, derived from the thing's name so it keeps its colour
 * everywhere), grey without a hue. The default slot replaces the initials (an icon of the thing's
 * kind). An image that fails to load falls back to the initials, and a new `src` gets its own try.
 * The image sits on a neutral grey, so a transparent logo keeps its own colours. `size` is the
 * kit's scale: `default` 28 px (a list's row), `sm` 20 px (a dense line: a menu, a picker).
 * Decorative (`aria-hidden`), since the row's text names the thing; `label` names it instead, for a
 * square that stands alone.
 */
const props = withDefaults(
    defineProps<{
        text: string
        hue?: number
        src?: string
        size?: "sm" | "default"
        label?: string
        class?: HTMLAttributes["class"]
    }>(),
    { size: "default" },
);
const failed = ref(false);
watch(() => props.src, () => {
    failed.value = false;
});
const image = computed(() => Boolean(props.src) && !failed.value);
const initials = computed(() => props.text.slice(0, 2).toUpperCase());
const tinted = computed(() => !image.value && props.hue !== undefined);
</script>

<template>
  <span
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :class="cn(
      'inline-flex shrink-0 items-center justify-center font-semibold',
      size === 'sm' ? 'size-5 rounded-sm text-3xs' : 'size-7 rounded-md text-2xs',
      tinted ? 'monogram' : 'bg-secondary text-muted-foreground',
      props.class,
    )"
    :data-size="size"
    data-slot="monogram"
    :role="label ? 'img' : undefined"
    :style="tinted ? { '--mono-h': hue } : undefined"
  >
    <img
      v-if="image"
      alt=""
      class="size-full rounded-[inherit] object-contain"
      :src="src"
      @error="failed = true"
    >
    <slot v-else>{{ initials }}</slot>
  </span>
</template>
