<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import type { BadgeVariants } from ".";
import OvTag from "openvue/tag";
import { cn } from "../../lib/utils";
import { Slot } from "../../lib/slot";
import { badgeSoftVariants, badgeVariants } from ".";

const props = defineProps<{
    variant?: BadgeVariants["variant"]
    class?: HTMLAttributes["class"]
    /** Kept for the call sites that pass `as="span"`: OpenVue's Tag is always a `<span>`. */
    as?: string | Component
    /** Lend the look to the one child instead. */
    asChild?: boolean
    /** A tinted pill with a dot in the variant's colour (`badgeSoftVariants`), not a word. */
    soft?: boolean
}>();

const classes = () => cn(props.soft ? badgeSoftVariants({ variant: props.variant }) : badgeVariants({ variant: props.variant }), props.class);

// OpenVue's Tag, unstyled: one `<span>`, our classes on it, our slot as its content.
</script>

<template>
  <Slot
    v-if="asChild"
    :class="classes()"
    data-slot="badge"
  >
    <slot />
  </Slot>
  <OvTag
    v-else
    data-slot="badge"
    :data-soft="soft || undefined"
    :pt="{ root: { class: classes() } }"
    unstyled
  >
    <span
      v-if="soft"
      aria-hidden="true"
      class="size-1.5 shrink-0 rounded-full bg-current opacity-60"
      data-slot="badge-dot"
    />
    <slot />
  </OvTag>
</template>
