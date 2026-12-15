<script setup lang="ts">
import type { Component, ComponentPublicInstance, HTMLAttributes } from "vue";
import { onBeforeUnmount } from "vue";
import { cn } from "../../lib/utils";
import { buttonVariants } from "../button";
import { useDialog } from "../dialog/context";
import DialogClose from "../dialog/DialogClose.vue";

const props = defineProps<{ as?: string | Component; asChild?: boolean; class?: HTMLAttributes["class"] }>();

// The alert dialog focuses its cancel when it opens.
const ctx = useDialog("AlertDialogCancel");
const register = (el: Element | ComponentPublicInstance | null) => {
    const node = el && "$el" in el ? el.$el : el;
    ctx.cancel.value = node instanceof HTMLElement ? node : undefined;
};
onBeforeUnmount(() => (ctx.cancel.value = undefined));
</script>

<template>
  <DialogClose
    :ref="register"
    :as="as"
    :as-child="asChild"
    :class="cn(
      buttonVariants({ variant: 'outline' }),
      'mt-2 sm:mt-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
      props.class,
    )"
    data-slot="alert-dialog-cancel"
  >
    <slot />
  </DialogClose>
</template>
