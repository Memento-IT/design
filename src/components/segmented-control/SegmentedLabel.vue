<script setup lang="ts">
/*
 * An option's word at the width it takes picked. Options are drawn regular and the picked one
 * medium, and a word grows when it is picked: on an inline band (as wide as its options) that
 * pushed its neighbours along each time the pick moved. An unseen copy at the picked weight holds
 * the width either way. It is a pseudo-element, so it is no text (a test's `textContent`, a copy)
 * and, hidden, no part of the option's accessible name. The default label is one; a custom
 * `#option` slot wraps its word in one too.
 */
defineProps<{ text: string }>();
</script>

<template>
  <span
    class="inline-grid min-w-0 after:invisible after:col-start-1 after:row-start-1 after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-text)]"
    data-slot="segmented-control-label"
    :data-text="text"
  >
    <span class="col-start-1 row-start-1 truncate">{{ text }}</span>
  </span>
</template>
