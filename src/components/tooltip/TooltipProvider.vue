<script setup lang="ts">
// The delay before a tooltip opens and reka's skip-delay, for every tooltip inside (context.ts).
import { provideTooltipProvider, type TooltipProviderProps } from "./context";

const props = withDefaults(defineProps<TooltipProviderProps>(), {
    delayDuration: 0,
    skipDelayDuration: 300,
    disabled: false,
});

provideTooltipProvider(props);
</script>

<template>
  <slot />
</template>
