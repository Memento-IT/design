<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { useAttrs } from "vue";
import { useVModel } from "@vueuse/core";
import OvInputText from "openvue/inputtext";
import { cn } from "../../lib/utils";

const props = defineProps<{
    defaultValue?: string | number
    /** `null` (a nullable field from an API) shows as empty, never as the text "null". */
    modelValue?: string | number | null
    /** Marks the value as wrong: `aria-invalid`, which draws the red edge. */
    invalid?: boolean
    /** `sm` is 28px (a toolbar's filter), `default` 32px; 44px on a touch screen either way. */
    size?: "sm" | "default"
    class?: HTMLAttributes["class"]
}>();

const emits = defineEmits<{
    (e: "update:modelValue", payload: string | number): void
}>();

const attrs = useAttrs();

const modelValue = useVModel(props, "modelValue", emits, {
    passive: true,
    defaultValue: props.defaultValue,
});

/**
 * What `v-model` on a native `<input type="number">` hands back: a number when the text parses as
 * one, the text otherwise ("" while empty). OpenVue's InputText always emits the text.
 */
function update (value: string | undefined) {
    const text = value ?? "";
    if (attrs.type !== "number") return (modelValue.value = text);
    const n = Number.parseFloat(text);
    modelValue.value = Number.isNaN(n) ? text : n;
}

// OpenVue's InputText, unstyled: the one `<input>`, its classes ours; `type`, `id`, `aria-*` fall through.
/** OpenVue's fields take text; a number shows as its digits. */
const text = computed(() => (modelValue.value === undefined ? undefined : String(modelValue.value ?? "")));
</script>

<template>
  <OvInputText
    :aria-invalid="invalid || undefined"
    :data-size="size ?? 'default'"
    data-slot="input"
    :model-value="text"
    :pt="{ root: { class: cn(
      'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input pointer-coarse:min-h-11 w-full min-w-0 rounded-lg border bg-card px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
      props.size === 'sm' ? 'h-7 px-2.5' : 'h-8',
      'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3',
      'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
      props.class,
    ) } }"
    unstyled
    @update:model-value="update"
  />
</template>
