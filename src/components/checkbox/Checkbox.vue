<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Check, Minus } from "lucide-vue-next";
import { computed, nextTick, ref, useAttrs } from "vue";
import OvCheckbox from "openvue/checkbox";
import { cn } from "../../lib/utils";

/** `true`, `false`, or `'indeterminate'` for a box that stands for a partly picked group. */
type CheckedState = boolean | "indeterminate";

defineOptions({ inheritAttrs: false });

// `undefined` default: a bare boolean prop would read `false`, and an unbound box could not tell.
const props = withDefaults(defineProps<{
    modelValue?: CheckedState | null
    defaultValue?: CheckedState
    disabled?: boolean
    required?: boolean
    /** Marks the choice as wrong: `aria-invalid` on the input, which draws the red edge. */
    invalid?: boolean
    name?: string
    /** The value a form submits when it is ticked (`on` by default, as a native checkbox). */
    value?: string
    /** On the native input, so a `<label for>` ticks it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined });

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
const attrs = useAttrs();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref<CheckedState>(props.defaultValue ?? false);
const current = computed<CheckedState>(() => props.modelValue ?? local.value);
const state = computed(() => (current.value === "indeterminate" ? "indeterminate" : current.value ? "checked" : "unchecked"));

const root = ref<{ $el: HTMLElement } | null>(null);

/** OpenVue is left uncontrolled (`default-value`): the box follows the model, and when a parent turns a change down, the native input is put back. */
function changed (on: boolean) {
    local.value = on;
    emit("update:modelValue", on);
    nextTick(() => {
        const input = root.value?.$el.querySelector("input");
        if (!input) return;
        input.checked = state.value === "checked";
        input.indeterminate = state.value === "indeterminate";
    });
}

const inputAttrs = computed(() => {
    const { class: _class, ...rest } = attrs;
    return {
        ...rest,
        "role": "checkbox",
        "aria-checked": state.value === "indeterminate" ? "mixed" : String(state.value === "checked"),
        "aria-invalid": props.invalid || undefined,
        "aria-required": props.required || undefined,
        "required": props.required || undefined,
        "name": props.name,
        "value": props.value ?? "on",
        "class": "absolute top-1/2 left-1/2 m-0 size-[calc(100%+2px)] -translate-x-1/2 -translate-y-1/2 cursor-[inherit] appearance-none opacity-0 outline-none pointer-coarse:min-h-11 pointer-coarse:min-w-11 disabled:cursor-not-allowed",
    };
});
// OpenVue's Checkbox, unstyled: a native input (role, keyboard, form value) laid over our box. (Not a template comment: in dev it would make the root a fragment.)
</script>

<template>
  <OvCheckbox
    ref="root"
    binary
    :default-value="state === 'checked'"
    :disabled="disabled"
    :indeterminate="state === 'indeterminate'"
    :input-id="id"
    :pt="{
      root: {
        'data-slot': 'checkbox',
        'data-state': state,
        'data-disabled': disabled ? '' : undefined,
        class: cn(
          'peer relative inline-block border-control-edge data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground data-[state=indeterminate]:border-primary has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input[aria-invalid=true]]:ring-destructive/20 dark:has-[input[aria-invalid=true]]:ring-destructive/40 has-[input[aria-invalid=true]]:border-destructive size-4 shrink-0 rounded-[4px] border bg-card shadow-xs transition-shadow outline-none has-[input:focus-visible]:ring-3 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
          props.class,
        ),
      },
      input: inputAttrs,
      box: { class: 'contents' },
    }"
    unstyled
    @value-change="changed($event === true)"
  >
    <template #icon>
      <span
        v-if="state !== 'unchecked'"
        class="pointer-events-none grid place-content-center text-current transition-none"
        data-slot="checkbox-indicator"
        :data-state="state"
      >
        <slot
          :model-value="current"
          :state="state"
        >
          <Minus
            v-if="state === 'indeterminate'"
            class="size-3.5"
            :stroke-width="3"
          />
          <Check
            v-else
            class="size-3.5"
          />
        </slot>
      </span>
    </template>
  </OvCheckbox>
</template>
