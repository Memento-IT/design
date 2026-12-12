<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import type { BadgeVariants } from ".";
import OvTag from "openvue/tag";
import { cn } from "../../lib/utils";
import { Slot } from "../../lib/slot";
import { badgeVariants } from ".";

const props = defineProps<{
    variant?: BadgeVariants["variant"]
    class?: HTMLAttributes["class"]
    /** Kept for the call sites that pass `as="span"`: OpenVue's Tag is always a `<span>`. */
    as?: string | Component
    /** Lend the look to the one child instead. */
    asChild?: boolean
}>();

// OpenVue's Tag, unstyled: one `<span>`, our classes on it, our slot as its content.
</script>

<template>
  <Slot
    v-if="asChild"
    :class="cn(badgeVariants({ variant }), props.class)"
    data-slot="badge"
  >
    <slot />
  </Slot>
  <OvTag
    v-else
    data-slot="badge"
    :pt="{ root: { class: cn(badgeVariants({ variant }), props.class) } }"
    unstyled
  >
    <slot />
  </OvTag>
</template>
