<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { ErrorStateVariant } from ".";
import { RotateCw, TriangleAlert } from "lucide-vue-next";
import { getCurrentInstance } from "vue";
import { Button } from "../button";
import { StatusDot } from "../status-dot";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/**
 * What a list or a page shows when it failed to load: what did not load (`title`, in the app's
 * words), why (`description`, often the error's message) and a way to try again. `block` stands
 * where the list would be, centred like `Empty`, its icon a red mark on a neutral tile (red is
 * broken; a tinted slab is for a confirm step only). `inline` is a callout's row for one section
 * of a page, the `failed` mark in front and the button on the right. It is `role="alert"`: it is
 * news when it appears. The retry button shows when the caller listens to `retry` (or forces it
 * with `retryable`), so an error with nothing to retry never offers a dead button; `retrying`
 * spins it while the new attempt runs.
 */
const props = withDefaults(defineProps<{
    title: string
    description?: string
    retrying?: boolean
    /** The button's word; by default the app's locale (`memento.retry`), else "Try again". */
    retryLabel?: string
    /** Show the retry button or not; by default, when a `retry` listener is bound. */
    retryable?: boolean
    variant?: ErrorStateVariant
    class?: HTMLAttributes["class"]
}>(), { variant: "block", retryable: undefined, description: undefined, retryLabel: undefined });

const emit = defineEmits<{ retry: [] }>();

const retryWord = useLocaleWord(() => props.retryLabel, "memento.retry", "Try again");

const instance = getCurrentInstance();
// Read at render: a listener is a vnode prop, not a reactive one, and a change of it re-renders.
const showRetry = () => props.retryable ?? Boolean(instance?.vnode.props?.["onRetry"]);
</script>

<template>
  <div
    v-if="variant === 'inline'"
    :class="cn('flex items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground', props.class)"
    data-slot="error-state"
    data-variant="inline"
    role="alert"
  >
    <StatusDot
      class="mt-0.5"
      decorative
      status="failed"
    />
    <div class="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2">
      <div class="min-w-0 flex-1 basis-48 break-words">
        <p
          class="m-0 font-medium"
          data-slot="error-state-title"
        >
          {{ title }}
        </p>
        <p
          v-if="description"
          class="m-0 mt-0.5 text-muted-foreground"
          data-slot="error-state-description"
        >
          {{ description }}
        </p>
      </div>
      <div
        v-if="showRetry() || $slots.actions"
        class="flex flex-wrap items-center gap-2"
        data-slot="error-state-actions"
      >
        <slot name="actions" />
        <Button
          v-if="showRetry()"
          :loading="retrying"
          size="sm"
          type="button"
          variant="outline"
          @click="emit('retry')"
        >
          <RotateCw aria-hidden="true" />{{ retryWord }}
        </Button>
      </div>
    </div>
  </div>
  <div
    v-else
    :class="cn('flex min-w-0 flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-balance md:p-12', props.class)"
    data-slot="error-state"
    data-variant="block"
    role="alert"
  >
    <div class="flex max-w-md flex-col items-center gap-2">
      <div
        aria-hidden="true"
        class="mb-2 flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-destructive [&_svg:not([class*='size-'])]:size-5"
        data-slot="error-state-icon"
      >
        <slot name="icon">
          <TriangleAlert />
        </slot>
      </div>
      <p
        class="m-0 text-base font-semibold text-foreground"
        data-slot="error-state-title"
      >
        {{ title }}
      </p>
      <p
        v-if="description"
        class="m-0 text-sm/relaxed break-words text-muted-foreground text-pretty"
        data-slot="error-state-description"
      >
        {{ description }}
      </p>
    </div>
    <div
      v-if="showRetry() || $slots.actions"
      class="flex flex-wrap items-center justify-center gap-2"
      data-slot="error-state-actions"
    >
      <Button
        v-if="showRetry()"
        :loading="retrying"
        size="sm"
        type="button"
        variant="outline"
        @click="emit('retry')"
      >
        <RotateCw aria-hidden="true" />{{ retryWord }}
      </Button>
      <slot name="actions" />
    </div>
  </div>
</template>
