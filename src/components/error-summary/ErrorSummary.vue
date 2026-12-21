<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { ErrorSummaryItem } from ".";
import { nextTick, ref, useId, watch } from "vue";
import { StatusDot } from "../status-dot";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { focusField } from "./focus";

/*
 * A refused save's errors, at the top of the form, each a link that puts the focus in its field
 * (`focusField`: a closed `<details>` around it opens first). When a new list arrives it takes the
 * focus itself: a screen reader reads its heading (the box is a group named by it) and the sighted
 * reader sees it scroll into view. That focus move is the one announcement of the refusal: no
 * toast, and the fields' errors are plain text (`Field`). A neutral box with a red mark, as a
 * `Callout`: the mark carries the colour.
 *
 * It knows no form library: the app gives it `{ id, label, message }` per error, the same id the
 * field's `Field` has. Pass a new array for each refusal: a new array is what takes the focus.
 */

const props = withDefaults(defineProps<{
    errors: ErrorSummaryItem[]
    /** The heading, in the app's words ("2 settings were not saved"); by default the app's locale (`memento.errorSummary`), else "There is a problem". */
    title?: string
    /** A line under the heading. */
    description?: string
    /** The heading's level, so the summary fits the page's outline (in a dialog: 3). */
    headingLevel?: 2 | 3 | 4
    /** Take the focus when a new, non-empty list arrives. Off: the app announces the refusal itself. */
    autofocus?: boolean
    class?: HTMLAttributes["class"]
}>(), { headingLevel: 2, autofocus: true });

defineSlots<{
    /** The heading's content instead of `title` (a count in a badge). */
    title?: () => unknown
}>();

const titleText = useLocaleWord(() => props.title, "memento.errorSummary", "There is a problem");
const box = ref<HTMLElement | null>(null);
const headingId = useId();

/** Puts the focus on the summary (after a refusal the app shows without a new list). */
function focus () {
    box.value?.focus();
}

watch(() => props.errors, errors => {
    if (props.autofocus && errors.length) void nextTick(focus);
}, { immediate: true });

defineExpose({ focus });
</script>

<template>
  <div
    v-if="errors.length"
    ref="box"
    :aria-labelledby="headingId"
    :class="cn('rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-offset-2 focus:outline-2 focus:outline-destructive', props.class)"
    data-slot="error-summary"
    role="group"
    tabindex="-1"
  >
    <div class="flex items-start gap-2.5">
      <StatusDot
        class="mt-0.5"
        decorative
        status="failed"
      />
      <div class="min-w-0 flex-1 break-words">
        <component
          :is="`h${headingLevel}`"
          :id="headingId"
          class="m-0 text-sm font-semibold"
          data-slot="error-summary-title"
        >
          <slot name="title">
            {{ titleText }}
          </slot>
        </component>
        <p
          v-if="description"
          class="m-0 mt-0.5 text-muted-foreground"
          data-slot="error-summary-description"
        >
          {{ description }}
        </p>
        <ul
          class="m-0 mt-1.5 flex list-none flex-col gap-1 p-0"
          data-slot="error-summary-list"
        >
          <li
            v-for="(item, index) in errors"
            :key="item.key ?? `${item.id}:${index}`"
          >
            <a
              class="font-medium text-foreground underline underline-offset-2 hover:text-link"
              data-slot="error-summary-link"
              :href="`#${item.id}`"
              @click.prevent="focusField(item.id)"
            >{{ item.label }}</a>: {{ item.message }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
