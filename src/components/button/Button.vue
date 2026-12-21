<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from "vue";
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

// While loading, the label stays where it was, so the button keeps its width, and in the
// accessibility tree, so it keeps its name: hidden by its colour and opacity, not by `visibility`
// or `aria-hidden` (either would leave a busy button without a name). The spinner is decorative:
// `aria-busy` says it.
//
// Loading is not native `disabled`, which would throw the focus to <body> from the button that was
// just pressed: the press is swallowed here instead, before the app's handler and a link's or a
// form's own action (the capture phase; a canceled click neither follows a link nor submits).
function swallow (event: Event) {
    if (!props.loading) return;
    event.preventDefault();
    event.stopImmediatePropagation();
}

// A native listener on the root, not a Vue one (`@click.capture`, `pt`'s `onClickCapture`): Vue
// stamps an event with the time its first Vue listener sees it and skips a later listener on the
// same element that is not older than that stamp. When the clock does not move between mount and
// press (a test's frozen `Date`), the capture listener's stamp made Vue skip the app's own @click.
const root = useTemplateRef<{ $el?: Element } | null>("root");
let bound: Element | null = null;
function bind () {
    const el = (root.value?.$el as Element | undefined) ?? null;
    if (el === bound) return;
    bound?.removeEventListener("click", swallow, true);
    el?.addEventListener("click", swallow, true);
    bound = el;
}
onMounted(bind);
onUpdated(bind);
onBeforeUnmount(() => {
    bound?.removeEventListener("click", swallow, true);
    bound = null;
});
</script>

<template>
  <Slot
    v-if="asChild"
    ref="root"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    :class="classes()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
  >
    <slot />
  </Slot>
  <OvButton
    v-else
    ref="root"
    :aria-busy="loading || undefined"
    :aria-disabled="loading || undefined"
    :as="element()"
    :data-size="size"
    data-slot="button"
    :data-variant="variant"
    :disabled="disabled || undefined"
    :pt="{ root: { class: classes() } }"
    unstyled
  >
    <LoaderCircle
      v-if="loading"
      aria-hidden="true"
      class="absolute inset-0 m-auto animate-spin"
      data-testid="button-spinner"
    />
    <span
      :class="loading ? 'contents text-transparent [&_*]:opacity-0' : 'contents'"
      data-slot="button-label"
    ><slot /></span>
  </OvButton>
</template>
