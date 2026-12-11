<script setup lang="ts">
/**
 * A live example: the kit's component running on the page an app gives it. Its source sits under it
 * in the page (`<<< ./demos/X.vue` in a «For developers» fold), so what you see and what you copy
 * are one file.
 */
withDefaults(defineProps<{
    /** What the example shows, above the frame. */
    title?: string
    /** The app's page (background) or a card's (card). */
    surface?: "background" | "card"
    /** No padding: for a part that fills its container (a table, a list). */
    flush?: boolean
    /** Centre the example in the frame (a lone button, a menu's trigger). */
    center?: boolean
}>(), { title: undefined, surface: "background", flush: false, center: false });
</script>

<template>
  <figure class="demo not-doc my-5">
    <figcaption
      v-if="title"
      class="mb-2 text-xs font-medium text-muted-foreground"
    >
      {{ title }}
    </figcaption>
    <div
      class="demo-frame overflow-x-auto rounded-xl border border-border"
      :class="[
        surface === 'card' ? 'bg-card' : 'bg-background',
        flush ? '' : 'p-6 max-md:p-4',
        center ? 'flex min-h-32 flex-wrap items-center justify-center gap-3' : '',
      ]"
    >
      <!-- The kit is written for an app in the browser (some parts reach for the document as they
           start), so the examples run there and not in the static build. -->
      <ClientOnly>
        <slot />
      </ClientOnly>
    </div>
  </figure>
</template>

<style scoped>
/* A demo is the app's own type, not the page's prose. */
.demo-frame {
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
