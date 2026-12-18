<script setup lang="ts" generic="T extends string | number">
import type { HTMLAttributes } from "vue";
import type { RadioOption } from ".";
import OvRadioButton from "openvue/radiobutton";
import OvRadioButtonGroup from "openvue/radiobuttongroup";
import { computed, nextTick, ref, useAttrs, useId, useSlots } from "vue";
import { cn } from "../../lib/utils";

/*
 * One choice out of a few, all in sight, on OpenVue's RadioButtonGroup and RadioButton, unstyled:
 * native radio inputs (one `name`), so the browser gives the keyboard (one Tab stop, the arrows move
 * and pick, skipping disabled ones), a form submits the value and a `<label>` picks. Each input is
 * laid, invisible, over a drawn circle, as the Checkbox's is over its box: the circle's edge is the
 * 3:1 control edge, a picked one has a blue dot, the focus ring shows when the input has the
 * keyboard's focus. Each option is a `<label>`, so its whole row (its text, its description) picks
 * it, at least 44px tall on touch. The description is read as the radio's description, not as part
 * of its name. `#option` replaces an option's label and description.
 *
 * The group is `role="radiogroup"` and takes the name (`aria-label` / `aria-labelledby`, a Field's
 * `labelId`) and `aria-describedby`; `invalid` and `required` are on the group too (`aria-invalid`,
 * `aria-required`), and `required` on every input, so a form checks it.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: T | null
    defaultValue?: T
    options: RadioOption<T>[]
    /** The inputs' `name`, for a form; one is made when none is given. */
    name?: string
    orientation?: "vertical" | "horizontal"
    disabled?: boolean
    /** Marks the choice as wrong: `aria-invalid` on the group, the circles' edges red. */
    invalid?: boolean
    required?: boolean
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined, defaultValue: undefined, orientation: "vertical" });

const emit = defineEmits<{ "update:modelValue": [value: T] }>();
defineSlots<{ option?: (scope: { option: RadioOption<T>; checked: boolean }) => unknown }>();
const attrs = useAttrs();
const slots = useSlots();

// Unbound, it keeps the value itself (`default-value` is where it starts); bound, it follows.
const local = ref(props.defaultValue ?? null) as { value: T | null };
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));

const uid = useId();
const groupName = computed(() => props.name ?? `${uid}-radio`);
const descriptionId = (index: number) => `${uid}-${index}-description`;

const group = ref<{ d_value: unknown; $el: HTMLElement } | null>(null);

/** OpenVue's group keeps its own value; when a parent turns a change down, it and the inputs are put back. */
function choose (value: T) {
    local.value = value;
    emit("update:modelValue", value);
    nextTick(() => {
        if (!group.value || group.value.d_value === current.value) return;
        group.value.d_value = current.value;
        group.value.$el.querySelectorAll<HTMLInputElement>("input[type=radio]").forEach((input, i) => {
            input.checked = props.options[i]?.value === current.value;
        });
    });
}

const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class")));
const hasDescriptions = computed(() => props.options.some(o => o.description));

const CIRCLE = "relative mt-0.5 size-4 shrink-0 rounded-full border border-control-edge bg-card shadow-xs transition-[border-color,box-shadow] duration-(--motion-fast) outline-none dark:bg-input/30 data-[state=checked]:border-primary has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 group-data-[invalid]/radio-group:border-destructive group-data-[invalid]/radio-group:has-[input:focus-visible]:ring-destructive/20 dark:group-data-[invalid]/radio-group:has-[input:focus-visible]:ring-destructive/40";
const INPUT = "absolute top-1/2 left-1/2 m-0 size-[calc(100%+2px)] -translate-x-1/2 -translate-y-1/2 cursor-[inherit] appearance-none opacity-0 outline-none";
const DOT = "pointer-events-none absolute inset-0 m-auto size-2 scale-0 rounded-full bg-primary transition-transform duration-(--motion-fast) data-[state=checked]:scale-100";

function ptFor (option: RadioOption<T>, index: number) {
    const state = option.value === current.value ? "checked" : "unchecked";
    return {
        root: { "data-slot": "radio-group-indicator", "data-state": state, "class": CIRCLE },
        input: {
            "class": INPUT,
            "required": props.required || undefined,
            "aria-describedby": option.description && !slots.option ? descriptionId(index) : undefined,
        },
        box: { class: "contents" },
        icon: { "data-state": state, "class": DOT },
    };
}
</script>

<template>
  <OvRadioButtonGroup
    ref="group"
    :model-value="current"
    :name="groupName"
    :pt="{
      root: {
        ...rootAttrs,
        'role': 'radiogroup',
        'aria-invalid': invalid || undefined,
        'aria-required': required || undefined,
        'aria-disabled': disabled || undefined,
        'data-slot': 'radio-group',
        'data-orientation': orientation,
        'data-invalid': invalid ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        'class': cn(
          'group/radio-group',
          orientation === 'horizontal' ? 'flex flex-wrap gap-x-6 gap-y-2' : cn('grid', hasDescriptions ? 'gap-3' : 'gap-2'),
          props.class,
        ),
      },
    }"
    unstyled
    @update:model-value="choose"
  >
    <label
      v-for="(option, index) in options"
      :key="option.value"
      class="flex cursor-pointer items-start gap-2.5 text-sm leading-5 pointer-coarse:min-h-11 pointer-coarse:py-2.5 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
      :data-disabled="disabled || option.disabled ? '' : undefined"
      data-slot="radio-group-item"
      :data-state="option.value === current ? 'checked' : 'unchecked'"
    >
      <OvRadioButton
        :disabled="disabled || option.disabled"
        :pt="ptFor(option, index)"
        unstyled
        :value="option.value"
      />
      <span class="flex min-w-0 flex-col gap-0.5">
        <slot
          :checked="option.value === current"
          name="option"
          :option="option"
        >
          <span class="font-medium">{{ option.label }}</span>
          <!-- Read as the radio's description (aria-describedby), not as part of its name. -->
          <span
            v-if="option.description"
            :id="descriptionId(index)"
            aria-hidden="true"
            class="text-muted-foreground"
            data-slot="radio-group-description"
          >{{ option.description }}</span>
        </slot>
      </span>
    </label>
  </OvRadioButtonGroup>
</template>
