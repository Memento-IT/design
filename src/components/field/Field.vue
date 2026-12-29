<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { FieldControlProps } from ".";
import { computed } from "vue";
import { Label } from "../label";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/*
 * One field of a form: its label, a hint and an error tied to one control. The control comes in the
 * default slot, with the ids to bind onto it (`describedBy` for `aria-describedby`, `invalid`): the
 * hint and the error get ids from `id` (`<id>-hint`, `<id>-error`), so a screen reader reads them
 * with the control. The error is plain text (no live region): a refused save announces itself once,
 * from its summary at the top of the form, not from every field at once.
 *
 * The hint is under the control, before the error: fields side by side in a row then keep their
 * labels on one line and their controls on another, whichever of them has a hint.
 *
 * `horizontal` is a settings row (Atlas' SettingRow, Linear's): the label and hint on the left, the
 * control on the right at one width, the error under the control. The field is its own container,
 * so the columns follow the card's width, not the window's; narrower than 36rem it stacks. A
 * control in the slot can align with `@xl:` variants, which read this container (`@xl:justify-end`
 * puts a switch at the right edge once there are columns).
 */

const props = withDefaults(defineProps<{
    /** The control's id: the label's `for`, and the root of the hint's and the error's ids. */
    id: string
    label?: string
    hint?: string
    /** What is wrong with the value, under the control; the control is then `invalid`. */
    error?: string
    /** A quiet "required" beside the label; the control gets `required` from the slot. */
    required?: boolean
    /** The word beside a required field's label; by default the app's locale (`memento.required`), else "required". */
    requiredLabel?: string
    orientation?: "vertical" | "horizontal"
    class?: HTMLAttributes["class"]
}>(), { orientation: "vertical" });

defineSlots<{
    default?: (scope: FieldControlProps) => unknown
    /** The label's content instead of `label` (a badge beside it). */
    label?: () => unknown
    /** More after the hint: a source, a recommended value, a link. */
    meta?: () => unknown
}>();

const requiredText = useLocaleWord(() => props.requiredLabel, "memento.required", "required");
const labelId = computed(() => `${props.id}-label`);
const hintId = computed(() => (props.hint ? `${props.id}-hint` : undefined));
const errorId = computed(() => (props.error ? `${props.id}-error` : undefined));
const scope = computed<FieldControlProps>(() => ({
    id: props.id,
    labelId: labelId.value,
    describedBy: [hintId.value, errorId.value].filter(Boolean).join(" ") || undefined,
    invalid: !!props.error,
    required: props.required,
}));
const horizontal = computed(() => props.orientation === "horizontal");
</script>

<template>
  <div
    :class="cn(horizontal && '@container', props.class)"
    :data-invalid="error ? '' : undefined"
    :data-orientation="orientation"
    data-slot="field"
  >
    <div :class="horizontal ? 'grid gap-2 @xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] @xl:items-start @xl:gap-6' : 'flex flex-col gap-2'">
      <!-- In columns, the label's first line is level with a 32px control (an input, a select). -->
      <div
        class="flex min-w-0 flex-col gap-1"
        :class="horizontal && '@xl:pt-1.5'"
      >
        <Label
          :id="labelId"
          class="block leading-snug"
          data-slot="field-label"
          :for="id"
        >
          <slot name="label">
            {{ label }}
          </slot>
          <span
            v-if="required"
            class="ml-1.5 text-xs font-normal text-muted-foreground"
            data-slot="field-required"
          >{{ requiredText }}</span>
        </Label>
        <template v-if="horizontal">
          <p
            v-if="hint"
            :id="hintId"
            class="m-0 text-xs text-muted-foreground"
            data-slot="field-hint"
          >
            {{ hint }}
          </p>
          <slot name="meta" />
        </template>
      </div>
      <div
        class="flex min-w-0 flex-col gap-1.5"
        data-slot="field-control"
      >
        <slot v-bind="scope" />
        <template v-if="!horizontal">
          <p
            v-if="hint"
            :id="hintId"
            class="m-0 text-xs text-muted-foreground"
            data-slot="field-hint"
          >
            {{ hint }}
          </p>
          <slot name="meta" />
        </template>
        <p
          v-if="error"
          :id="errorId"
          class="m-0 text-xs text-destructive-foreground"
          data-slot="field-error"
        >
          {{ error }}
        </p>
      </div>
    </div>
  </div>
</template>
