<script setup lang="ts" generic="T extends string | number">
import type { HTMLAttributes } from "vue";
import type { SelectOption } from "../select";
import { Check, ChevronDown, Search, X } from "lucide-vue-next";
import OvMultiSelect from "openvue/multiselect";
import { computed, onMounted, ref, useAttrs } from "vue";
import { useFloating } from "../../lib/floating";
import { useLocaleWord } from "../../lib/locale";
import { cn, touchTarget } from "../../lib/utils";

/*
 * Several choices from a list, on OpenVue's MultiSelect: `Select`'s box and list, each row with a
 * check box, and the list stays open while the reader picks. OpenVue gives the behaviour (the
 * combobox on a hidden input, ↑/↓, Space or Enter to pick, type-ahead, ARIA), the classes below the
 * look. The box shows the choices as chips (the first few and «+N») or as a count; `filter` puts a
 * search over the list. The list is placed by `useFloating`, at least as wide as the box.
 *
 * What this adds to OpenVue's:
 * - Escape with the list open closes it, marked handled, so a dialog around stays open; with the
 *   list closed it goes on to the dialog or the app (OpenVue's marked it either way).
 * - Delete or Backspace on the closed box empties a clearable one, as `Select`.
 * - The list's focus-trap ends are out of the Tab order (axe's aria-hidden-focus), and a Tab in the
 *   search closes the list and goes on from the box.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** The picked values, in the order picked (the chips follow the list's). */
    modelValue?: T[]
    defaultValue?: T[]
    options: SelectOption<T>[]
    /** Shown while nothing is picked. */
    placeholder?: string
    /** `chips`: the picked labels (the first `max-chips`, then «+N»); `count`: «3 selected». */
    display?: "chips" | "count"
    /** How many chips before «+N». */
    maxChips?: number
    /** The count's words, `{0}` the number; by default the app's OpenVue locale (`selectionMessage`). */
    selectedLabel?: string
    /** A search over the list, which takes the focus when it opens. */
    filter?: boolean
    filterPlaceholder?: string
    /** Shown when the search matches nothing; by default the app's OpenVue locale. */
    emptyFilterMessage?: string
    /** Shown when there are no options; by default the app's OpenVue locale. */
    emptyMessage?: string
    size?: "sm" | "default"
    disabled?: boolean
    /** Marks the choice as wrong: `aria-invalid` on the combobox, which draws the red edge. */
    invalid?: boolean
    /** A ✕ in the box while something is picked, which empties it; Delete or Backspace on the closed box too. */
    clearable?: boolean
    /** The ✕'s accessible name; by default the app's OpenVue locale (`clear`), else "Clear". */
    clearLabel?: string
    required?: boolean
    /** On the combobox (an input), so a `<Label for>` names it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined, defaultValue: undefined, display: "chips", maxChips: 2, size: "default" });

const emit = defineEmits<{ "update:modelValue": [value: T[]] }>();
defineSlots<{ option?: (scope: { option: SelectOption<T>; selected: boolean }) => unknown }>();
const attrs = useAttrs();

const TRIGGER = `border-input [&_svg:not([class*='text-'])]:text-muted-foreground has-[:focus-visible]:border-ring has-[:focus-visible]:ring-ring/50 has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40 has-[[aria-invalid=true]]:border-destructive dark:bg-input/30 dark:hover:bg-input/50 relative flex w-fit min-w-0 cursor-default items-center gap-2 rounded-lg border bg-card px-3 py-1 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none has-[:focus-visible]:ring-3 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[size=default]:h-8 data-[size=sm]:h-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;
const CONTENT = "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 flex max-h-(--floating-available-height) min-w-[8rem] flex-col overflow-hidden rounded-lg border shadow-md data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1";
const ITEM = `data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 px-2 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;
const BOX = "flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input shadow-xs transition-colors group-data-[state=checked]/item:border-primary group-data-[state=checked]/item:bg-primary group-data-[state=checked]/item:text-primary-foreground";
const CHIP = "inline-flex h-5 max-w-40 min-w-0 shrink-0 items-center rounded-sm bg-secondary px-1.5 text-xs text-secondary-foreground";
const FILTER = "placeholder:text-muted-foreground dark:bg-input/30 border-input h-8 w-full min-w-0 rounded-md border bg-card ps-8 pe-2 text-base shadow-xs outline-none md:text-sm pointer-coarse:h-11 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3";

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref<T[]>(props.defaultValue ?? []) as { value: T[] };
const current = computed<T[]>(() => props.modelValue ?? local.value);
const opened = ref(false);

function choose (value: T[] | null | undefined) {
    local.value = value ?? [];
    emit("update:modelValue", local.value);
}

/** The picked options' labels, in the list's order. */
const pickedLabels = computed(() => props.options.filter(o => current.value.includes(o.value)).map(o => o.label));
const chips = computed(() => pickedLabels.value.slice(0, props.maxChips));
const more = computed(() => pickedLabels.value.length - chips.value.length);

const clearText = useLocaleWord(() => props.clearLabel, "clear", "Clear");
const countWords = useLocaleWord(() => props.selectedLabel, "selectionMessage", "{0} selected");
const countText = computed(() => countWords.value.replace("{0}", String(pickedLabels.value.length)));
const canClear = computed(() => props.clearable && pickedLabels.value.length > 0 && !props.disabled);

/** Delete or Backspace on the closed, focused box empties a clearable one. */
function onComboboxKeydown (event: KeyboardEvent) {
    if (!canClear.value || opened.value || (event.key !== "Delete" && event.key !== "Backspace")) return;
    event.preventDefault();
    choose([]);
}

// The trigger's ARIA and test ids go on the combobox (the hidden input), the rest on the box.
const onCombobox = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-") || key.startsWith("data-"))));
const onRoot = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !(key in onCombobox.value) && key !== "class")));

/** The part of OpenVue's MultiSelect instance this drives (its typings leave it out). */
interface MultiSelectApi {
    $el: HTMLElement
    overlayVisible: boolean
    hide: (isFocus?: boolean) => void
    alignOverlay: () => void
    onEscapeKey: (event: KeyboardEvent) => void
}
const ov = ref<MultiSelectApi | null>(null);
onMounted(() => {
    const c = ov.value;
    if (!c) return;
    // OpenVue places the list on open and again as the search changes it; `useFloating` does.
    c.alignOverlay = () => {};
    c.onEscapeKey = event => {
        if (!c.overlayVisible) return;
        event.preventDefault();
        c.hide(true);
    };
});

/** Tab in the search: the list closes and the focus goes on from the box (OpenVue's would leave the page). */
function onFilterKeydown (event: KeyboardEvent) {
    if (event.key !== "Tab" || !ov.value) return;
    ov.value.hide(true);
    ov.value.$el.querySelector<HTMLElement>("input[role=combobox]")?.focus();
}

// Under the box, start-aligned, 10px from the viewport's edge, as `Select`'s.
const { place, release } = useFloating({ side: "bottom", align: "start", sideOffset: 0, collisionPadding: 10 });
function enter (el: Element) {
    const panel = el as HTMLElement;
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
        "data-slot": "multi-select-trigger",
        "data-size": props.size,
        "data-state": opened.value ? "open" : "closed",
        "data-placeholder": pickedLabels.value.length ? undefined : "",
        "data-disabled": props.disabled ? "" : undefined,
        // The chips are in the box, not in the combobox (a hidden input): this says they belong to a
        // control that is off, as `Select`'s text does inside its disabled combobox.
        "aria-disabled": props.disabled || undefined,
        // On a touch screen the box is a field's height, as Input's (44px), whatever its size.
        "class": cn(TRIGGER, touchTarget, "pointer-coarse:min-h-11 max-md:text-base", props.class),
    },
    hiddenInputContainer: { class: "sr-only" },
    hiddenInput: {
        ...onCombobox.value,
        // What is picked, read with the combobox's name (the box's chips are not the input's).
        "value": pickedLabels.value.join(", "),
        "aria-required": props.required || undefined,
        "aria-invalid": props.invalid || onCombobox.value["aria-invalid"] || undefined,
        "onKeydown": onComboboxKeydown,
    },
    labelContainer: { class: "flex min-w-0 flex-1 items-center overflow-hidden" },
    label: { "data-slot": "multi-select-value", "class": "flex min-w-0 items-center gap-1" },
    dropdown: { class: "contents" },
    overlay: { "data-slot": "multi-select-content", "data-state": "open", "class": CONTENT },
    header: { class: "border-b p-1" },
    pcFilterContainer: { root: { class: "relative" } },
    pcFilter: { root: { class: FILTER, onKeydown: onFilterKeydown } },
    pcFilterIconContainer: { root: { class: "pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-muted-foreground" } },
    listContainer: { class: "min-h-0 w-full min-w-(--floating-anchor-width) flex-1 overflow-x-hidden overflow-y-auto" },
    list: { class: "p-1 outline-none" },
    option: ({ context }: OptionContext) => ({
        "data-slot": "multi-select-item",
        "data-state": context.selected ? "checked" : "unchecked",
        "data-highlighted": context.focused ? "" : undefined,
        "data-disabled": context.disabled ? "" : undefined,
        "class": cn("group/item", ITEM),
    }),
    // OpenVue's check box in each row (an input) is not drawn: the row is the option, and its box is ours.
    pcOptionCheckbox: { root: { class: "hidden" } },
    emptyMessage: { "data-slot": "multi-select-empty", "class": "px-2 py-6 text-center text-sm text-muted-foreground" },
    // The focus-trap ends are `aria-hidden`: out of the Tab order (axe's aria-hidden-focus).
    hiddenFirstFocusableEl: { class: "sr-only", tabindex: -1 },
    hiddenLastFocusableEl: { class: "sr-only", tabindex: -1 },
    hiddenSelectedMessage: { class: "sr-only" },
    hiddenEmptyMessage: { class: "sr-only" },
    hiddenFilterResult: { class: "sr-only" },
    transition: { onEnter: enter, onBeforeLeave: beforeLeave, onAfterLeave: release },
}));
</script>

<template>
  <OvMultiSelect
    ref="ov"
    :auto-filter-focus="filter"
    :disabled="disabled"
    :empty-filter-message="emptyFilterMessage"
    :empty-message="emptyMessage"
    :filter="filter"
    :filter-placeholder="filterPlaceholder"
    :input-id="id"
    :model-value="current"
    option-disabled="disabled"
    option-label="label"
    option-value="value"
    :options="options"
    :placeholder="placeholder"
    :pt="pt"
    scroll-height="none"
    :show-clear="clearable"
    :show-toggle-all="false"
    unstyled
    @before-hide="opened = false"
    @before-show="opened = true"
    @update:model-value="choose"
  >
    <template #value>
      <template v-if="!pickedLabels.length">
        {{ placeholder }}
      </template>
      <template v-else-if="display === 'count'">
        <span class="truncate">{{ countText }}</span>
      </template>
      <template v-else>
        <span
          v-for="label in chips"
          :key="label"
          :class="CHIP"
          data-slot="multi-select-chip"
        ><span class="truncate">{{ label }}</span></span>
        <span
          v-if="more > 0"
          :class="CHIP"
          data-slot="multi-select-chip"
        >+{{ more }}</span>
      </template>
    </template>
    <template #clearicon="{ clearCallback }">
      <button
        v-if="canClear"
        :aria-label="clearText"
        class="-mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground opacity-70 outline-none hover:bg-accent hover:opacity-100 pointer-coarse:size-7"
        data-pc-section="clearicon"
        data-slot="multi-select-clear"
        tabindex="-1"
        type="button"
        @click.stop="clearCallback"
      >
        <X
          aria-hidden="true"
          class="size-3.5"
        />
      </button>
    </template>
    <template #dropdownicon>
      <ChevronDown
        aria-hidden="true"
        class="size-4 opacity-50"
      />
    </template>
    <template #filtericon>
      <Search
        aria-hidden="true"
        class="size-4"
      />
    </template>
    <template #option="{ option, selected }">
      <span
        aria-hidden="true"
        :class="BOX"
      ><Check
        v-if="selected"
        class="size-3.5"
      /></span>
      <span class="flex min-w-0 items-center gap-2"><slot
        name="option"
        :option="option"
        :selected="selected"
      >{{ option.label }}</slot></span>
    </template>
  </OvMultiSelect>
</template>
