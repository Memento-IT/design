<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { StatTone, StatTrend } from ".";
import { ArrowDown, ArrowUp } from "lucide-vue-next";
import { computed } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/**
 * One figure with its label: the label small and grey, the figure large, in `tabular-nums` so
 * figures line up; `hint` a grey line under it; `delta` the change («+12 %», «−3 h») beside the
 * figure, with an arrow from `trend`. The change is grey (the colour rule: fine is grey, not
 * green); `tone` makes it orange or red when the change is the problem. The arrow is decoration:
 * the trend is read out in words (`memento.trend.up` / `memento.trend.down`). `emphasis` is the
 * one figure a page is about, a size larger; at most one per page. No box of its own: bare in a
 * row, or inside a Card.
 */
const props = withDefaults(defineProps<{
    label: string
    value?: string | number
    hint?: string
    delta?: string
    trend?: StatTrend
    tone?: StatTone
    emphasis?: boolean
    class?: HTMLAttributes["class"]
}>(), { value: undefined, hint: undefined, delta: undefined, trend: undefined, tone: "default" });

const up = useLocaleWord(() => undefined, "memento.trend.up", "Up");
const down = useLocaleWord(() => undefined, "memento.trend.down", "Down");
const trendWord = computed(() => (props.trend === "up" ? up.value : props.trend === "down" ? down.value : undefined));

const TONE: Record<StatTone, string> = {
    default: "text-muted-foreground",
    warning: "text-warning-foreground",
    destructive: "text-destructive-foreground",
};
</script>

<template>
  <div
    :class="cn('flex min-w-0 flex-col gap-1', props.class)"
    :data-emphasis="emphasis || undefined"
    data-slot="stat"
  >
    <p
      class="m-0 text-sm text-muted-foreground"
      data-slot="stat-label"
    >
      {{ label }}
    </p>
    <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <p
        :class="cn('m-0 leading-none font-semibold tracking-tight text-foreground tabular-nums', emphasis ? 'text-3xl' : 'text-2xl')"
        data-slot="stat-value"
      >
        <slot name="value">
          {{ value }}
        </slot>
      </p>
      <p
        v-if="delta"
        :class="cn('m-0 inline-flex items-center gap-0.5 text-xs font-medium tabular-nums', TONE[tone])"
        data-slot="stat-delta"
        :data-tone="tone"
        :data-trend="trend"
      >
        <ArrowUp
          v-if="trend === 'up'"
          aria-hidden="true"
          class="size-3.5"
        />
        <ArrowDown
          v-else-if="trend === 'down'"
          aria-hidden="true"
          class="size-3.5"
        />
        <span
          v-if="trendWord"
          class="sr-only"
        >{{ `${trendWord} ` }}</span>{{ delta }}
      </p>
    </div>
    <p
      v-if="hint"
      class="m-0 text-xs text-muted-foreground"
      data-slot="stat-hint"
    >
      {{ hint }}
    </p>
  </div>
</template>
