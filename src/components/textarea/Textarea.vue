<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { useVModel } from "@vueuse/core";
import OvTextarea from "openvue/textarea";
import { cn } from "../../lib/utils";

const props = defineProps<{
    class?: HTMLAttributes["class"]
    defaultValue?: string | number
    /** `null` (a nullable field from an API) shows as empty, never as the text "null". */
    modelValue?: string | number | null
    /** Marks the value as wrong: `aria-invalid`, which draws the red edge. */
    invalid?: boolean
}>();

const emits = defineEmits<{
    (e: "update:modelValue", payload: string | number): void
}>();

const modelValue = useVModel(props, "modelValue", emits, {
    passive: true,
    defaultValue: props.defaultValue,
});

// OpenVue's Textarea, unstyled: the one `<textarea>`, its classes ours. Its `autoResize` stays off:
// `field-sizing-content` already grows the box with its text, without a script measuring it.
/** OpenVue's fields take text; a number shows as its digits. */
const text = computed(() => (modelValue.value === undefined ? undefined : String(modelValue.value ?? "")));
</script>

<template>
  <OvTextarea
    :aria-invalid="invalid || undefined"
    data-slot="textarea"
    :model-value="text"
    :pt="{ root: { class: cn('border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-lg border bg-card px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm', props.class) } }"
    unstyled
    @update:model-value="(v: string) => (modelValue = v)"
  />
</template>
