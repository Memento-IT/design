<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { useAttrs } from "vue";
import OvMessage from "openvue/message";
import { StatusDot, type Status } from "../status-dot";
import { cn } from "../../lib/utils";

/**
 * A callout (a warning, an error, a note above a page's content): neutral like the page, its
 * status mark on the left carries the colour, so a page of them does not shout. `failed` is broken,
 * `waiting` asks something of you, `running` is Atlas at work, `idle` (the default) a plain note.
 * Not a tinted slab: a tinted box is for a confirm step only, where the stakes are the point. Give
 * it `role="alert"` / `role="status"` as the content needs; the mark is decorative, the words say it.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{ status?: Status; class?: HTMLAttributes["class"] }>(), { status: "idle" });

const attrs = useAttrs();

// OpenVue's Message, unstyled, through its `container` slot: its root is the box, its content
// wrapper the row of mark and text. Message makes every message an assertive live alert; a
// callout has only the role its caller gives it, so those three attributes are nulled.
</script>

<template>
  <OvMessage
    :pt="{
      root: {
        ...attrs,
        'data-slot': 'callout',
        'data-status': status,
        role: attrs.role,
        'aria-live': attrs['aria-live'],
        'aria-atomic': attrs['aria-atomic'],
        class: cn('rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground', props.class),
      },
      contentWrapper: { class: 'flex items-start gap-2.5' },
    }"
  >
    <template #container>
      <StatusDot
        class="mt-0.5"
        decorative
        :status="status"
      />
      <div class="min-w-0 flex-1 break-words">
        <slot />
      </div>
    </template>
  </OvMessage>
</template>
