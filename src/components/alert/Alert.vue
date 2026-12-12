<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { AlertVariants } from ".";
import { useAttrs } from "vue";
import OvMessage from "openvue/message";
import { cn } from "../../lib/utils";
import { alertContentVariants, alertVariants } from ".";

defineOptions({ inheritAttrs: false });

const props = defineProps<{
    class?: HTMLAttributes["class"]
    variant?: AlertVariants["variant"]
}>();

const attrs = useAttrs();

// OpenVue's Message, unstyled, through its `container` slot: no icon, text box or close button,
// just its root (the box) and its content wrapper (the grid) around our slot. The caller's
// attributes go on the root itself, not through Message's <Transition>. Message adds
// `aria-live="assertive" aria-atomic="true"`; nulled, so a `role="status"` alert stays polite.
</script>

<template>
  <OvMessage
    :pt="{
      root: {
        ...attrs,
        'data-slot': 'alert',
        role: attrs.role ?? 'alert',
        'aria-live': attrs['aria-live'],
        'aria-atomic': attrs['aria-atomic'],
        class: cn(alertVariants({ variant }), props.class),
      },
      contentWrapper: { class: alertContentVariants({ variant }) },
    }"
    unstyled
  >
    <template #container>
      <slot />
    </template>
  </OvMessage>
</template>
