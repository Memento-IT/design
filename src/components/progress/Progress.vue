<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/**
 * How far a task has got: a bar that fills (an upload, a migration's mailboxes, a sync). Without a
 * `value` it is indeterminate: a segment slides along the track, for a task under way whose end
 * we cannot measure yet. A native `role="progressbar"` (OpenVue's ProgressBar fixes the maximum at
 * 100, announces a value while indeterminate and puts the number inside the fill): `max` sets the
 * scale (12 files), `value-text` what a screen reader says («3 of 12 files»), `label` its name
 * (else `aria-labelledby`, passed through, or «Progress»). `show-value` writes the percentage beside
 * the bar. Blue: the product at work. The sliding segment keeps moving under reduced motion,
 * slower: a still bar would say nothing is happening.
 */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
    defineProps<{
        value?: number | null
        max?: number
        label?: string
        valueText?: string
        showValue?: boolean
        size?: "sm" | "default"
        /**
         * The fill's colour: blue by default (under way); `warning` (orange) when the bar asks
         * something of the reader (a budget nearly spent), `destructive` (red) when it is over (a
         * budget overrun). The words beside it say it too. `success` (green) is for an app that tints
         * its statuses (as Badge `soft`): a budget within bounds.
         */
        tone?: "default" | "success" | "warning" | "destructive"
        class?: HTMLAttributes["class"]
    }>(),
    { value: undefined, max: 100, label: undefined, valueText: undefined, showValue: false, size: "default", tone: "default", class: undefined },
);

const FILL = { default: "bg-primary", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" } as const;
const name = useLocaleWord(() => props.label, "memento.progress", "Progress");
const determinate = computed(() => props.value !== undefined && props.value !== null);
const clamped = computed(() => Math.min(Math.max(props.value ?? 0, 0), props.max));
const percent = computed(() => (props.max > 0 ? Math.round((clamped.value / props.max) * 100) : 0));
</script>

<template>
  <div
    :class="cn('flex w-full items-center gap-3', props.class)"
    data-slot="progress"
    :data-state="determinate ? (clamped >= max ? 'complete' : 'loading') : 'indeterminate'"
  >
    <div
      :aria-label="$attrs['aria-labelledby'] ? undefined : name"
      :aria-valuemax="max"
      aria-valuemin="0"
      :aria-valuenow="determinate ? clamped : undefined"
      :aria-valuetext="determinate ? valueText : undefined"
      class="relative min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
      :class="size === 'sm' ? 'h-1' : 'h-2'"
      data-slot="progress-track"
      role="progressbar"
      v-bind="$attrs"
    >
      <div
        v-if="determinate"
        class="h-full rounded-full transition-[width] duration-(--motion-base) ease-out"
        :class="FILL[tone]"
        data-slot="progress-fill"
        :data-tone="tone"
        :style="{ width: `${percent}%` }"
      />
      <div
        v-else
        class="memento-progress-slide absolute inset-y-0 left-0 w-1/3 rounded-full"
        :class="FILL[tone]"
        data-keep-motion
        data-slot="progress-fill"
      />
    </div>
    <span
      v-if="showValue && determinate"
      aria-hidden="true"
      class="w-9 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums"
      data-slot="progress-value"
    >{{ percent }}%</span>
  </div>
</template>

<style>
/* The indeterminate segment: across the track and off its end, again. Slower under reduced motion. */
@keyframes memento-progress-slide {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(300%);
  }
}
.memento-progress-slide {
  animation: memento-progress-slide 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .memento-progress-slide {
    animation-duration: 3.5s;
  }
}
</style>
