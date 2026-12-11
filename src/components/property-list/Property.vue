<script setup lang="ts">
/**
 * One labelled property of a `PropertyList`: the label, then the value as a pill (an icon and a
 * word, a mono ref, a link). `plain` drops the pill, for a control or a value that is not a state.
 * `wrap` keeps the pill but lets a sentence (a policy's verdict) take more lines instead of being cut:
 * a `title` is no help on touch or to the keyboard.
 */
defineProps<{ label: string; plain?: boolean; wrap?: boolean }>();
</script>

<template>
  <div
    class="min-w-0"
    data-slot="property"
  >
    <dt class="mb-1 text-2xs text-muted-foreground">
      {{ label }}
    </dt>
    <dd class="m-0 min-w-0">
      <span
        v-if="plain"
        class="text-sm"
      ><slot /></span>
      <span
        v-else
        class="inline-flex max-w-full min-w-0 items-center gap-1.5 border border-border bg-card px-2 text-xs text-foreground [&_a]:text-foreground [&_a]:no-underline [&_a:hover]:underline"
        :class="wrap ? 'min-h-6 rounded-xl py-1 leading-snug' : 'h-6 truncate rounded-full'"
      >
        <slot />
      </span>
    </dd>
  </div>
</template>
