<script setup lang="ts" generic="T extends string | number">
import type { HTMLAttributes } from "vue";
import type { SegmentedOption } from ".";
import OvSelectButton from "openvue/selectbutton";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { cn, touchTarget } from "../../lib/utils";
import SegmentedLabel from "./SegmentedLabel.vue";

/*
 * One of a few options side by side (a period, a status filter), on OpenVue's SelectButton: the
 * tabs' grey track, the picked option raised on it. OpenVue's SelectButton is a `group` of toggle
 * buttons (`aria-pressed`, a Tab stop each); for "exactly one of these" this makes it a radio
 * group, as the native one: `role="radiogroup"` and `role="radio"` + `aria-checked`, one Tab stop
 * (the picked option, else the first that can be picked), and the arrow keys move *and* pick,
 * skipping disabled options and wrapping round; Home and End go to the ends. Space or Enter on an
 * option picks it (the button's own click). `#option` replaces an option's icon and text.
 *
 * Options are drawn regular and the picked one medium: five medium words in a toolbar outweighed
 * the page's title, and the raised option alone marked the pick. Each word holds its picked width
 * (`SegmentedLabel`), so moving the pick shifts nothing.
 */

const props = withDefaults(defineProps<{
    modelValue?: T | null
    defaultValue?: T
    options: SegmentedOption<T>[]
    /** A press on the picked option clears it (`null`). Off: one option is always picked. */
    allowEmpty?: boolean
    /** Stretch to the container, the options sharing its width. Off: as wide as its options. */
    fluid?: boolean
    size?: "sm" | "default"
    disabled?: boolean
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined, defaultValue: undefined, size: "default" });

const emit = defineEmits<{ "update:modelValue": [value: T | null] }>();
defineSlots<{ option?: (scope: { option: SegmentedOption<T>; selected: boolean }) => unknown }>();

// Unbound, it keeps the value itself (`default-value` is where it starts); bound, it follows.
const local = ref(props.defaultValue ?? null) as { value: T | null };
watch(() => props.modelValue, value => {
    if (value !== undefined) local.value = value;
});
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));

function choose (value: T | null) {
    local.value = value;
    emit("update:modelValue", value);
}

const enabled = computed(() => (props.disabled ? [] : props.options.filter(o => !o.disabled)));
/** The one option Tab lands on: the picked one, else the first that can be picked. */
const tabStop = computed(() => (enabled.value.some(o => o.value === current.value) ? current.value : enabled.value[0]?.value));

const group = ref<{ $el: HTMLElement } | null>(null);

/** An inline track that scrolls keeps the picked option in sight: on first draw and when it changes. */
function revealPicked () {
    const index = props.options.findIndex(o => o.value === current.value);
    const option = group.value?.$el.querySelectorAll<HTMLElement>("[role=radio]")[index];
    if (!option || props.fluid) return;
    const track = group.value!.$el;
    if (track.scrollWidth <= track.clientWidth) return;
    const left = option.offsetLeft - track.offsetLeft;
    if (left < track.scrollLeft) track.scrollLeft = left;
    else if (left + option.offsetWidth > track.scrollLeft + track.clientWidth) track.scrollLeft = left + option.offsetWidth - track.clientWidth;
}
onMounted(revealPicked);
watch(current, () => nextTick(revealPicked));
/** A radio group's arrows: move to the next (or previous) option that can be picked, and pick it. */
function onKeydown (event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || !enabled.value.length) return;
    const list = enabled.value;
    const at = list.findIndex(o => o.value === current.value);
    const rtl = !!group.value?.$el.closest("[dir=rtl]");
    let next: number;
    switch (event.key) {
        case "ArrowDown":
            next = at + 1;
            break;
        case "ArrowUp":
            next = at - 1;
            break;
        case "ArrowRight":
            next = rtl ? at - 1 : at + 1;
            break;
        case "ArrowLeft":
            next = rtl ? at + 1 : at - 1;
            break;
        case "Home":
            next = 0;
            break;
        case "End":
            next = list.length - 1;
            break;
        default:
            return;
    }
    event.preventDefault();
    // Nothing picked yet: ↓/→ go to the first, ↑/← to the last.
    if (at === -1 && next === -2) next = list.length - 1;
    const option = list[(next + list.length) % list.length]!;
    if (option.value !== current.value) choose(option.value);
    const index = props.options.indexOf(option);
    group.value?.$el.querySelectorAll<HTMLElement>("[role=radio]")[index]?.focus();
}

const BUTTON = `text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-normal data-[state=active]:font-medium whitespace-nowrap transition-[color,box-shadow] outline-none focus-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-card data-[state=active]:shadow-sm dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;

/** What OpenVue hands a toggle button's pass-through: its state, and the button's own instance (keyed by value). */
interface ToggleContext { context: { active: boolean }; instance: { $: { vnode: { key: unknown } } } }

const pt = computed(() => ({
    root: {
        "role": "radiogroup",
        "aria-disabled": props.disabled || undefined,
        "data-slot": "segmented-control",
        "data-size": props.size,
        "onKeydown": onKeydown,
        "class": cn(
            "bg-muted text-muted-foreground items-center rounded-lg p-0.75 data-[size=default]:h-9 data-[size=sm]:h-8 pointer-coarse:h-11!",
            // Inline, a row wider than its container scrolls inside the track (no scrollbar drawn)
            // instead of spilling out of it and widening a phone's page; fluid options shrink and truncate.
            props.fluid ? "flex w-full" : "inline-flex w-fit max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            props.class,
        ),
    },
    pcToggleButton: {
        root: ({ context, instance }: ToggleContext) => ({
            "role": "radio",
            "aria-checked": context.active,
            "aria-pressed": undefined,
            "tabindex": instance.$.vnode.key === tabStop.value ? 0 : -1,
            "data-slot": "segmented-control-item",
            "data-state": context.active ? "active" : "inactive",
            // Fluid, the options share the band (flex-1) and a word truncates in its share. Inline,
            // each is as wide as its word (flex-none): its word may truncate (min-w-0, for a fluid
            // band), so an option's smallest width is its padding, and an equal share of a band as
            // wide as its options cut every word longer than the average («Month», «CSV»).
            "class": cn(BUTTON, touchTarget, props.fluid ? "min-w-0" : "flex-none"),
        }),
        content: { class: "contents" },
    },
}));
</script>

<template>
  <OvSelectButton
    ref="group"
    :allow-empty="allowEmpty"
    data-key="value"
    :disabled="disabled"
    :model-value="current"
    option-disabled="disabled"
    option-label="label"
    option-value="value"
    :options="options"
    :pt="pt"
    unstyled
    @update:model-value="choose"
  >
    <template #option="{ option }">
      <slot
        name="option"
        :option="option"
        :selected="option.value === current"
      >
        <component
          :is="option.icon"
          v-if="option.icon"
          aria-hidden="true"
        />
        <SegmentedLabel :text="option.label" />
      </slot>
    </template>
  </OvSelectButton>
</template>
