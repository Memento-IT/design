<script setup lang="ts">
import { Ban, Check, LoaderCircle, X } from "lucide-vue-next";
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import type { Status } from ".";

/**
 * A 16px status mark: `running` spins, `waiting` (on a person) is a filled ring with a bang, `done` a
 * check, `queued` (in line for Atlas) a grey dashed ring, `failed` a cross, `blocked` a ban, `idle` a hollow dot. Colour is the signal's (blue Atlas
 * at work, orange you, red broken, grey done or idle), the shape says it too, and
 * the word is there for screen readers (`label` overrides it; else the app's locale, `memento.status.<status>`,
 * else English). `still` draws `running` as a
 * half-filled ring instead: a list of many moving items (the Roadmap's Now) is not a wall of spinners.
 * `decorative` is for a mark beside the word it stands for ("CI failing", "Merged"): hidden from
 * screen readers, which would otherwise hear the state twice, or an English default beside it.
 */
const props = defineProps<{ status: Status; label?: string; still?: boolean; decorative?: boolean; class?: HTMLAttributes["class"] }>();
const ENGLISH: Record<Status, string> = {
    running: "Running",
    waiting: "Waiting",
    queued: "Queued",
    done: "Done",
    failed: "Failed",
    blocked: "Blocked",
    idle: "Idle",
};
const name = useLocaleWord(() => props.label, () => `memento.status.${props.status}`, () => ENGLISH[props.status]);
const tone = computed(
    () =>
        ({
            running: "text-info",
            waiting: "text-warning",
            queued: "text-muted-foreground",
            done: "text-muted-foreground",
            failed: "text-destructive",
            blocked: "text-destructive",
            idle: "text-muted-foreground",
        })[props.status],
);
</script>

<template>
  <span
    :aria-hidden="decorative ? 'true' : undefined"
    :aria-label="decorative ? undefined : name"
    :class="cn('inline-flex size-4 shrink-0 items-center justify-center', tone, props.class)"
    data-slot="status-dot"
    :data-status="status"
    :role="decorative ? undefined : 'img'"
  >
    <svg
      v-if="status === 'running' && still"
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 16 16"
    >
      <circle
        cx="8"
        cy="8"
        fill="none"
        r="6"
        stroke="currentColor"
        stroke-width="1.75"
      />
      <path
        d="M8 4a4 4 0 0 1 0 8z"
        fill="currentColor"
      />
    </svg>
    <LoaderCircle
      v-else-if="status === 'running'"
      aria-hidden="true"
      class="size-4 animate-spin"
    />
    <svg
      v-else-if="status === 'waiting'"
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 16 16"
    >
      <circle
        cx="8"
        cy="8"
        fill="currentColor"
        r="7"
      />
      <path
        d="M8 4.2v4.4"
        stroke="var(--background)"
        stroke-linecap="round"
        stroke-width="1.8"
      />
      <circle
        cx="8"
        cy="11.4"
        fill="var(--background)"
        r="1.05"
      />
    </svg>
    <svg
      v-else-if="status === 'queued'"
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 16 16"
    >
      <circle
        cx="8"
        cy="8"
        fill="none"
        r="6"
        stroke="currentColor"
        stroke-dasharray="2.6 2.1"
        stroke-width="1.6"
      />
    </svg>
    <span
      v-else-if="status === 'done'"
      class="inline-flex size-3.5 items-center justify-center rounded-full bg-current"
    >
      <Check
        aria-hidden="true"
        class="size-2.5 text-background"
        :stroke-width="3.5"
      />
    </span>
    <span
      v-else-if="status === 'failed'"
      class="inline-flex size-3.5 items-center justify-center rounded-full bg-current"
    >
      <X
        aria-hidden="true"
        class="size-2.5 text-background"
        :stroke-width="3.5"
      />
    </span>
    <Ban
      v-else-if="status === 'blocked'"
      aria-hidden="true"
      class="size-3.5"
      :stroke-width="2.25"
    />
    <span
      v-else
      aria-hidden="true"
      class="size-2 rounded-full border-[1.5px] border-current"
    />
  </span>
</template>
