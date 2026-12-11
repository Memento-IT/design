<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";

/**
 * A row of labelled properties under a page's title: a small grey label over each value, the
 * values as quiet pills (`Property`). The thing's state at a glance (a run's status, runner and
 * context; a PR's checks, review and branch) instead of a sentence of badges and links. Taken from
 * Linear's session and PR headers. A `<dl>`, so each label is read with its value.
 */
const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <dl
    :class="cn('m-0 flex flex-wrap gap-x-5 gap-y-3', props.class)"
    data-slot="property-list"
  >
    <slot />
  </dl>
</template>
