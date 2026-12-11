<script lang="ts" setup>
import type { ToasterProps } from "vue-sonner";
import { useMutationObserver } from "@vueuse/core";
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon, XIcon } from "lucide-vue-next";
import { ref } from "vue";
import { cn } from "../../lib/utils";
import { Toaster as Sonner } from "vue-sonner";
import "vue-sonner/style.css";

const props = defineProps<ToasterProps>();

// Sonner's own theme defaults to light and never follows the page: its close button then took
// light colours on a dark toast (a near-black X on the dark popover). Follow `.dark` on <html>,
// which lib/theme.ts sets from the Light / Dark / System toggle.
const isDark = () => document.documentElement.classList.contains("dark");
const dark = ref(isDark());
useMutationObserver(document.documentElement, () => (dark.value = isDark()), { attributes: true, attributeFilter: ["class"] });
</script>

<template>
  <Sonner
    v-bind="props"
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
    :theme="props.theme ?? (dark ? 'dark' : 'light')"
  >
    <template #success-icon>
      <CircleCheckIcon class="size-4" />
    </template>
    <template #info-icon>
      <InfoIcon class="size-4" />
    </template>
    <template #warning-icon>
      <TriangleAlertIcon class="size-4" />
    </template>
    <template #error-icon>
      <OctagonXIcon class="size-4" />
    </template>
    <template #loading-icon>
      <div>
        <Loader2Icon class="size-4 animate-spin" />
      </div>
    </template>
    <template #close-icon>
      <XIcon class="size-4" />
    </template>
  </Sonner>
</template>

<style>
/*
 * The close button as the design system's ghost icon button, inside the toast's top-right corner,
 * instead of Sonner's bordered circle hanging off the top-left one. The selectors outrank
 * vue-sonner's own (theme and hover rules included), whatever order the two sheets load in.
 */
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"]:has([data-close-button]) {
  padding-right: 2.75rem;
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button] {
  left: auto;
  right: 0.625rem;
  top: 0.625rem;
  bottom: auto;
  transform: none;
  width: 1.5rem;
  height: 1.5rem;
  border: 0;
  border-radius: calc(var(--radius) - 4px);
  background: transparent;
  color: var(--muted-foreground);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button]:hover {
  background: var(--accent);
  color: var(--accent-foreground);
}
[data-sonner-toaster][data-sonner-theme] [data-sonner-toast][data-styled="true"] [data-close-button]:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--ring);
}
</style>
