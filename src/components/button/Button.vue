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
    /**
     * The action it sent is in flight: a spinner over the label, at the same size, and no second
     * press. It stays focusable (`aria-disabled`, `aria-busy`), so a button pressed from the
     * keyboard keeps the focus while it works.
     */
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
const classes = () => cn(buttonVariants({ variant: props.variant, size: props.size }), props.loading && "relative cursor-progress active:scale-100", props.class);

// Loading is not native `disabled`, which would throw the focus to <body> from the button that was
// just pressed: the press is swallowed here instead, before the app's handler and a link's or a
// form's own action (the capture phase; a canceled click neither follows a link nor submits).
function swallow (event: MouseEvent) {
    if (!props.loading) return;
    event.preventDefault();
    event.stopImmediatePropagation();
}
</script>

<template>
  <Slot
    v-if="asChild"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    :class="classes()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
    @click.capture="swallow"
  >
    <slot />
  </Slot>
  <OvButton
    v-else
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    :as="element()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
    :disabled="disabled || undefined"
    :pt="{ root: { class: classes(), onClickCapture: swallow } }"
    unstyled
  >
    <LoaderCircle
      v-if="loading"
      aria-hidden="true"
      class="absolute inset-0 m-auto animate-spin"
      data-testid="button-spinner"
    />
    <span
      :class="loading ? 'contents invisible' : 'contents'"
      data-slot="button-label"
    ><slot /></span>
  </OvButton>
</template>
