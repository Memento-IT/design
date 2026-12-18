<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, nextTick, ref, useAttrs } from "vue";
import OvToggleSwitch from "openvue/toggleswitch";
import { cn } from "../../lib/utils";

defineOptions({ inheritAttrs: false });

// `undefined` default: a bare boolean prop would read `false`, and an unbound box could not tell.
const props = withDefaults(defineProps<{
    modelValue?: boolean | null
    defaultValue?: boolean
    disabled?: boolean
    required?: boolean
    /** Marks the choice as wrong: `aria-invalid` on the input, which draws the red edge. */
    invalid?: boolean
    name?: string
    /** The value a form submits when it is on (`on` by default, as a native checkbox). */
    value?: string
    /** On the native input, so a `<label for>` flips it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined });

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
const attrs = useAttrs();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue ?? false);
const on = computed(() => (props.modelValue ?? local.value) === true);
const state = computed(() => (on.value ? "checked" : "unchecked"));

const root = ref<{ $el: HTMLElement } | null>(null);

/** OpenVue is left uncontrolled (`default-value`): the switch follows the model, and when a parent turns a change down, the native input is put back. */
function changed (value: boolean) {
    local.value = value;
    emit("update:modelValue", value);
    nextTick(() => {
        const input = root.value?.$el.querySelector("input");
        if (input) input.checked = on.value;
    });
}

const inputAttrs = computed(() => {
    const { class: _class, ...rest } = attrs;
    return {
        ...rest,
        "aria-checked": String(on.value),
        "aria-invalid": props.invalid || undefined,
        "aria-required": props.required || undefined,
        "required": props.required || undefined,
        "name": props.name,
        "value": props.value ?? "on",
        "class": "absolute top-1/2 left-1/2 m-0 size-[calc(100%+2px)] -translate-x-1/2 -translate-y-1/2 cursor-[inherit] appearance-none opacity-0 outline-none pointer-coarse:min-h-11 pointer-coarse:min-w-11",
    };
});
// OpenVue's ToggleSwitch, unstyled: a native input (role switch, keyboard, form value) laid over our track. (Not a template comment: in dev it would make the root a fragment.)
</script>

<template>
  <OvToggleSwitch
    ref="root"
    :default-value="on"
    :disabled="disabled"
    :input-id="id"
    :pt="{
      root: {
        'data-slot': 'switch',
        'data-state': state,
        'data-disabled': disabled ? '' : undefined,
        class: cn(
          'peer relative data-[state=checked]:bg-primary data-[state=unchecked]:bg-control-edge has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-3 has-[input[aria-invalid=true]]:ring-destructive/20 dark:has-[input[aria-invalid=true]]:ring-destructive/40 inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none has-[input:focus-visible]:ring-3 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
          props.class,
        ),
      },
      input: inputAttrs,
      slider: { class: 'contents' },
      handle: {
        'data-slot': 'switch-thumb',
        'data-state': state,
        class: 'bg-primary-foreground shadow-sm pointer-events-none block size-4 rounded-full ring-0 transition-transform duration-(--motion-fast) data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0',
      },
    }"
    unstyled
    @value-change="changed($event === true)"
  >
    <template #handle>
      <slot
        :model-value="on"
        name="thumb"
      />
    </template>
  </OvToggleSwitch>
</template>
