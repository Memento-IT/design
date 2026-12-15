<script setup lang="ts">
// The alert's answer that goes on: a `Button` that closes the dialog after its `@click`. When the
// handler returns a promise the dialog waits for it: the button is busy (one press, the focus
// kept), Escape and the cancel do nothing, and the dialog closes once it resolves. Rejected, it
// stays open, so the app can say what went wrong (its own catch) and the reader can try again or
// cancel; the rejection is the app's to report, it goes no further here.
import type { Component, HTMLAttributes } from "vue";
import type { ButtonVariants } from "../button";
import { onBeforeUnmount, watch } from "vue";
import { Button } from "../button";
import { useDialog } from "../dialog/context";

const props = withDefaults(defineProps<{
    as?: string | Component
    asChild?: boolean
    variant?: ButtonVariants["variant"]
    class?: HTMLAttributes["class"]
    /** `@click`: the work. A returned promise keeps the dialog open and the button busy until it settles. */
    onClick?: (event: MouseEvent) => unknown
}>(), { as: "button", variant: "default" });

const ctx = useDialog("AlertDialogAction");

// A press whose promise settles after the dialog was closed some other way (the app's `open`)
// changes nothing: each run has its number, and a close starts a new one.
let run = 0;
function settle () {
    run++;
    ctx.busy.value = false;
}
watch(() => ctx.open.value, open => {
    if (!open) settle();
});
onBeforeUnmount(settle);

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
    !!value && typeof (value as PromiseLike<unknown>).then === "function";

async function press (event: MouseEvent) {
    if (ctx.busy.value) return;
    const result = props.onClick?.(event);
    if (!isPromise(result)) {
        ctx.setOpen(false);
        return;
    }
    const mine = ++run;
    ctx.busy.value = true;
    let done = false;
    try {
        await result;
        done = true;
    } catch {
        // Stays open: the app shows its error.
    }
    if (mine !== run) return;
    ctx.busy.value = false;
    if (done) ctx.setOpen(false);
}
</script>

<template>
  <Button
    :as="as"
    :as-child="asChild"
    :class="props.class"
    data-slot="alert-dialog-action"
    :loading="ctx.busy.value"
    :variant="variant"
    @click="press"
  >
    <slot />
  </Button>
</template>
