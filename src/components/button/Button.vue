<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import type { ButtonVariants } from ".";
import { LoaderCircle } from "lucide-vue-next";
import OvButton from "openvue/button";
import { cn } from "../../lib/utils";
import { Slot } from "../../lib/slot";
import { buttonVariants } from ".";

interface Props {
    variant?: ButtonVariants["variant"]
    size?: ButtonVariants["size"]
    class?: HTMLAttributes["class"]
    disabled?: boolean
    /** The action it sent is in flight: a spinner in front of the label, and no second press. */
    loading?: boolean
    /** The element or component to draw: `a` for a link that looks like a button. */
    as?: string | Component
    /** Lend the look to the one child instead (a `RouterLink`, an `<a>`). */
    asChild?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    as: "button",
});

// Otherwise OpenVue's Button, unstyled: its root takes our classes, the label is our slot. (No
// comments in the template: in dev a comment between the branches makes the root a fragment.)
// `button` goes to OpenVue as `BUTTON`, its own default: it draws `as` through
// resolveDynamicComponent, which resolves a lowercase `button` to the component itself (its name
// is Button), so a second OpenVue Button rendered inside the first, without our `unstyled`.
const element = () => (props.as === "button" ? "BUTTON" : props.as);
const classes = () => cn(buttonVariants({ variant: props.variant, size: props.size }), props.loading && "disabled:opacity-70", props.class);
</script>

<template>
  <Slot
    v-if="asChild"
    :aria-busy="loading || undefined"
    :class="classes()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
  >
    <slot />
  </Slot>
  <OvButton
    v-else
    :aria-busy="loading || undefined"
    :as="element()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
    :disabled="disabled || loading || undefined"
    :pt="{ root: { class: classes() } }"
    unstyled
  >
    <LoaderCircle
      v-if="loading"
      aria-hidden="true"
      class="animate-spin"
      data-testid="button-spinner"
    />
    <slot />
  </OvButton>
</template>
