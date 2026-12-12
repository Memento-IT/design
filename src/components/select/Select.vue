<script setup lang="ts" generic="T extends string | number">
import type { HTMLAttributes } from "vue";
import type { SelectOption } from ".";
import { Check, ChevronDown } from "lucide-vue-next";
import OvSelect from "openvue/select";
import { computed, onMounted, ref, useAttrs } from "vue";
import { useFloating } from "../../lib/floating";
import { cn, touchTarget } from "../../lib/utils";

/*
 * A select on OpenVue's Select: the trigger (a box with the focusable combobox in it) and the list
 * of `options`. OpenVue gives the behaviour (keyboard, type-ahead, ARIA), the classes below the look.
 * The list opens under the trigger, at least as wide, and flips above it when there is no room
 * (`useFloating`, as reka's `position="popper"` did). `#option` replaces an option's text in the list.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: T
    defaultValue?: T
    options: SelectOption<T>[]
    /** Shown while nothing is picked. */
    placeholder?: string
    size?: "sm" | "default"
    disabled?: boolean
    required?: boolean
    name?: string
    /** On the combobox, so a `<Label for>` names it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined, size: "default" });

const emit = defineEmits<{ "update:modelValue": [value: T] }>();
defineSlots<{ option?: (scope: { option: SelectOption<T>; selected: boolean }) => unknown }>();
const attrs = useAttrs();

const TRIGGER = `border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground data-[state=closed]:has-[:focus-visible]:border-ring data-[state=closed]:has-[:focus-visible]:ring-ring/50 has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40 has-[[aria-invalid=true]]:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-fit cursor-default items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none data-[state=closed]:has-[:focus-visible]:ring-3 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[size=default]:h-8 data-[size=sm]:h-7 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;
const CONTENT = "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 max-h-(--floating-available-height) min-w-[8rem] overflow-x-hidden overflow-y-auto rounded-lg border shadow-md data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1";
const ITEM = `data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2`;

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue) as { value: T | undefined };
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));
const picked = computed(() => props.options.some(o => o.value === current.value));
const opened = ref(false);

function choose (value: T) {
    local.value = value;
    emit("update:modelValue", value);
}

// The trigger's ARIA and test ids go on the combobox (the focusable span), the rest on the box.
const onCombobox = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-") || key.startsWith("data-"))));
const onRoot = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !(key in onCombobox.value) && key !== "class")));

// A `<Label for>` names the combobox, as it named reka's `<button>` (the combobox is a span now).
const labelledBy = ref<string>();
onMounted(() => {
    const label = props.id ? document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(props.id)}"]`) : null;
    if (!label) return;
    if (!label.id) label.id = `${props.id}-label`;
    labelledBy.value = label.id;
});

// Under the trigger, start-aligned, no gap but the `translate-y-1`, 10px from the viewport's edge: reka's popper.
const ov = ref<{ $el: HTMLElement } | null>(null);
const { place, release } = useFloating({ side: "bottom", align: "start", sideOffset: 0, collisionPadding: 10 });
function enter (el: Element) {
    const panel = el as HTMLElement;
    // OpenVue placed it (absolute, below or above, with a gutter); our helper takes over.
    panel.style.transformOrigin = "";
    panel.style.marginTop = "";
    if (ov.value) place(ov.value.$el, panel);
}
function beforeLeave (el: Element) {
    (el as HTMLElement).dataset["state"] = "closed";
}

interface OptionContext { context: { selected: boolean; focused: boolean; disabled: boolean } }

const pt = computed(() => ({
    root: {
        ...onRoot.value,
        "data-slot": "select-trigger",
        "data-size": props.size,
        "data-state": opened.value ? "open" : "closed",
        "data-placeholder": picked.value ? undefined : "",
        "data-disabled": props.disabled ? "" : undefined,
        "class": cn(TRIGGER, touchTarget, props.class),
    },
    label: {
        ...onCombobox.value,
        "data-slot": "select-value",
        "aria-required": props.required || undefined,
        "class": "outline-none",
    },
    dropdown: { class: "contents" },
    overlay: { "data-slot": "select-content", "data-state": "open", "class": CONTENT },
    listContainer: { class: "p-1 w-full min-w-(--floating-anchor-width) scroll-my-1" },
    option: ({ context }: OptionContext) => ({
        "data-slot": "select-item",
        "data-state": context.selected ? "checked" : "unchecked",
        "data-highlighted": context.focused ? "" : undefined,
        "data-disabled": context.disabled ? "" : undefined,
        "class": ITEM,
    }),
    emptyMessage: { class: "sr-only" },
    hiddenFirstFocusableEl: { class: "sr-only" },
    hiddenLastFocusableEl: { class: "sr-only" },
    hiddenSelectedMessage: { class: "sr-only" },
    hiddenEmptyMessage: { class: "sr-only" },
    hiddenFilterResult: { class: "sr-only" },
    transition: { onEnter: enter, onBeforeLeave: beforeLeave, onAfterLeave: release },
}));
</script>

<template>
  <OvSelect
    ref="ov"
    :aria-labelledby="labelledBy"
    :disabled="disabled"
    :input-id="id"
    :label-id="id"
    :model-value="current"
    :name="name"
    option-disabled="disabled"
    option-label="label"
    option-value="value"
    :options="options"
    :placeholder="placeholder"
    :pt="pt"
    scroll-height="none"
    unstyled
    @before-hide="opened = false"
    @before-show="opened = true"
    @update:model-value="choose"
  >
    <template #dropdownicon>
      <ChevronDown
        aria-hidden="true"
        class="size-4 opacity-50"
      />
    </template>
    <template #option="{ option, selected }">
      <span class="absolute right-2 flex size-3.5 items-center justify-center">
        <span
          v-if="selected"
          aria-hidden="true"
        ><Check class="size-4" /></span>
      </span>
      <span><slot
        name="option"
        :option="option"
        :selected="selected"
      >{{ option.label }}</slot></span>
    </template>
  </OvSelect>
</template>
