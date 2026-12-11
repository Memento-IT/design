<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { computed } from "vue";
import { StatusDot, type Status } from "../status-dot";
import { cn } from "../../lib/utils";
import { Slot } from "../../lib/slot";

/**
 * One row of a list, the way T3 Code draws them: no card, rows separated by space. A leading
 * monogram (from `monogram`, e.g. a repo's initials) or the `leading` slot (an icon), the title,
 * one meta line under it, and on the right the time (mono) and the status. `hue` tints the
 * monogram (`.monogram` in theme.css; any hue 0–360, e.g. one derived from a repo's name). Give it `as="a"` /
 * `:as="RouterLink"` to make the whole row the link (`as-child` lends the row's look to the one
 * element in its slot instead).
 */
const props = withDefaults(
    defineProps<{
        as?: string | Component
        asChild?: boolean
        title?: string
        meta?: string
        monogram?: string
        hue?: number
        time?: string
        status?: Status
        class?: HTMLAttributes["class"]
    }>(),
    { as: "div" },
);
const initials = computed(() => (props.monogram ?? "").slice(0, 2).toUpperCase());
// A component (`:as="RouterLink"`) is a link too: only a plain element tag can be inert.
const interactive = computed(() => props.as === "a" || props.as === "button" || typeof props.as !== "string" || props.asChild);
const rowClass = computed(() =>
    cn(
        "group/row flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-foreground no-underline",
        interactive.value && "cursor-pointer transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
        props.class,
    ),
);
</script>

<template>
  <!-- as-child: the slot's one element (a RouterLink with its own content) is the row, the row's classes merged in. -->
  <Slot
    v-if="asChild"
    :class="rowClass"
    data-slot="list-row"
  >
    <slot />
  </Slot>
  <component
    :is="as"
    v-else
    :class="rowClass"
    data-slot="list-row"
  >
    <span
      v-if="$slots.leading || monogram"
      aria-hidden="true"
      class="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-2xs font-semibold"
      :class="hue === undefined ? 'bg-secondary text-muted-foreground' : 'monogram'"
      :style="hue === undefined ? undefined : { '--mono-h': hue }"
    >
      <slot name="leading">{{ initials }}</slot>
    </span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-medium"><slot>{{ title }}</slot></span>
      <span
        v-if="$slots.meta || meta"
        class="block truncate text-xs text-muted-foreground"
      >
        <slot name="meta">{{ meta }}</slot>
      </span>
      <!-- A line below the meta for what is not the row's state (an agent's note on a Work row). -->
      <span
        v-if="$slots.extra"
        class="mt-0.5 block min-w-0"
      ><slot name="extra" /></span>
    </span>
    <span
      v-if="$slots.trailing || time || status"
      class="flex shrink-0 items-center gap-2"
    >
      <slot name="trailing" />
      <span
        v-if="time"
        class="font-mono text-2xs text-muted-foreground tabular-nums"
      >{{ time }}</span>
      <StatusDot
        v-if="status"
        :status="status"
      />
    </span>
  </component>
</template>
