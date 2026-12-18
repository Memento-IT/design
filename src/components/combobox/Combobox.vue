<script setup lang="ts" generic="E extends ComboboxOption<string | number> | ComboboxGroup<ComboboxOption<string | number>>">
import type { HTMLAttributes } from "vue";
import type { ComboboxGroup, ComboboxOption } from ".";
import { Check, ChevronDown, X } from "lucide-vue-next";
import OvAutoComplete from "openvue/autocomplete";
import { computed, onMounted, ref, shallowRef, useAttrs, useSlots, watch } from "vue";
import { useFloating } from "../../lib/floating";
import { useLocaleWord } from "../../lib/locale";
import { cn, touchTarget } from "../../lib/utils";

/*
 * A field to type into to find one item in a long list, on OpenVue's AutoComplete: OpenVue gives the
 * combobox (`role="combobox"`, `aria-expanded`, `aria-activedescendant`, ↑/↓ through the list,
 * Enter picks, Escape closes), the classes below the look: the field drawn as `Input`, the list as
 * `Select`'s, placed by `useFloating` at least as wide as the field.
 *
 * What this adds to OpenVue's:
 * - `v-model` is the picked item's `value`. OpenVue writes every keystroke to its model; here the
 *   text typed is a search, never a value.
 * - It filters `options` itself (case and accents ignored, on the label, description and keywords)
 *   unless `filter` is off, when `@search` hands the text to the app.
 * - Leaving the field: a text that names an item exactly picks it, an empty one clears the value,
 *   any other puts back the picked item's label (OpenVue's `forceSelection` emptied it).
 * - Escape with the list open closes it, puts back the picked item's label and is marked handled, so
 *   the sheet or dialog around stays open; with the list closed it is left to them (OpenVue's
 *   swallowed it). ↓ on a closed field opens the list (OpenVue's did nothing).
 * - The dropdown and clear buttons are named and out of the Tab order, as the APG's combobox.
 */

defineOptions({ inheritAttrs: false });

/** An item: `E` itself, or what `E`'s groups hold (so the slots see the app's own item type). */
type O = E extends ComboboxGroup<infer I> ? I : E;
type V = O["value"];

const props = withDefaults(defineProps<{
    modelValue?: V | null
    defaultValue?: V
    /** The items, or headed groups of them. */
    options: E[]
    /** The kit filters `options` as the reader types. Off: the app does, on `@search`. */
    filter?: boolean
    /** A button at the end that lists every item. */
    dropdown?: boolean
    /** A button that clears the picked item. */
    clearable?: boolean
    placeholder?: string
    /** Shown in the list when nothing matches; by default the app's OpenVue locale (`emptySearchMessage`), else "No results". */
    emptyMessage?: string
    /** The dropdown button's accessible name; by default the locale's `memento.showAll`, else "Show all". */
    toggleLabel?: string
    /** The clear button's accessible name; by default the locale's `clear`, else "Clear". */
    clearLabel?: string
    size?: "sm" | "default"
    invalid?: boolean
    disabled?: boolean
    /** On the input, so a `<Label for>` names it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), {
    modelValue: undefined,
    defaultValue: undefined,
    filter: true,
    dropdown: true,
    placeholder: undefined,
    size: "default",
    id: undefined,
});

const emptyText = useLocaleWord(() => props.emptyMessage, "emptySearchMessage", "No results");
const toggleText = useLocaleWord(() => props.toggleLabel, "memento.showAll", "Show all");
const clearText = useLocaleWord(() => props.clearLabel, "clear", "Clear");

const emit = defineEmits<{
    "update:modelValue": [value: V | null]
    /** The text typed (`""` from the dropdown button), for an app that searches itself. */
    "search": [query: string]
}>();
defineSlots<{
    /** An item's content in the list (its label and description by default). */
    option?: (scope: { option: O; selected: boolean }) => unknown
    /** A mark before each item in the list, and before the picked item's label in the field: a dot, an avatar. */
    leading?: (scope: { option: O; selected: boolean }) => unknown
}>();
const slots = useSlots();
const attrs = useAttrs();

// ── The value ───────────────────────────────────────────────────────────────────────────────
// Unbound, it keeps the value itself (`default-value` is where it starts); bound, it follows.
const local = ref(props.defaultValue ?? null) as { value: V | null };
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));

function choose (value: V | null) {
    if (value === current.value) return;
    local.value = value;
    emit("update:modelValue", value);
}

const grouped = computed(() => props.options.some(o => "options" in o));
const groups = computed(() => (grouped.value ? props.options as unknown as ComboboxGroup<O>[] : [{ heading: "", options: props.options as unknown as O[] }]));
const all = computed(() => groups.value.flatMap(g => g.options));
const headingOf = computed(() => new Map(groups.value.flatMap(g => g.options.map(o => [o, g.heading] as const))));

/** The last item picked, kept for an app whose `options` are its search's results (the item may be gone from them). */
const remembered = shallowRef<O>();
const picked = computed(() => all.value.find(o => o.value === current.value) ?? (remembered.value?.value === current.value ? remembered.value : undefined));

/** What the reader typed since the field last showed the picked item's label; `null` while it does. */
const typed = ref<string | null>(null);
watch(() => props.modelValue, value => {
    if (value !== undefined) local.value = value;
    typed.value = null;
});

/** OpenVue's model: the typed text, else the picked item (its label is the input's text). */
const ovValue = computed(() => typed.value ?? picked.value ?? null);

function onOvUpdate (value: O | string | null | undefined) {
    if (typeof value === "string") {
        typed.value = value;
        return;
    }
    typed.value = null;
    if (value) remembered.value = value;
    choose(value ? value.value : null);
}

// ── The search ──────────────────────────────────────────────────────────────────────────────
const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();
const query = ref("");
/** A new list on every search, even an unchanged one: OpenVue opens the panel when its suggestions change. */
const searches = ref(0);
function onComplete (event: { query: string }) {
    query.value = event.query;
    searches.value++;
    emit("search", event.query);
}
const suggestions = computed(() => {
    void searches.value;
    const needle = props.filter ? normalize(query.value.trim()) : "";
    const matches = (o: O) => !needle || normalize(`${o.label} ${o.description ?? ""} ${o.keywords ?? ""}`).includes(needle);
    if (!grouped.value) return (props.options as unknown as O[]).filter(matches);
    return groups.value.map(g => ({ ...g, options: g.options.filter(matches) })).filter(g => g.options.length);
});

/** Leaving the field: an exact name picks its item, nothing clears, anything else goes back to the picked item. */
function onBlur () {
    if (typed.value === null) return;
    const text = normalize(typed.value.trim());
    typed.value = null;
    if (!text) return choose(null);
    const match = all.value.find(o => !o.disabled && normalize(o.label) === text);
    if (match) {
        remembered.value = match;
        choose(match.value);
    }
}

// ── OpenVue's AutoComplete, adjusted ──────────────────────────────────────────────────────────
/** The part of OpenVue's AutoComplete instance this drives (its typings leave it out). */
interface AutoCompleteApi {
    $id: string
    overlayVisible: boolean
    hide: (isFocus?: boolean) => void
    search: (event: Event, query: string, source: string) => void
    alignOverlay: () => void
    onEscapeKey: (event: KeyboardEvent) => void
    onArrowDownKey: (event: KeyboardEvent) => void
}
const ov = ref<AutoCompleteApi | null>(null);
const open = ref(false);
/** The listbox: OpenVue's `aria-controls` names the panel around it, which has no role. */
const listId = ref<string>();
onMounted(() => {
    const c = ov.value;
    if (!c) return;
    listId.value = `${c.$id}_list`;
    // OpenVue places the panel on open and again on every render while it is open; `useFloating` does.
    c.alignOverlay = () => {};
    c.onEscapeKey = event => {
        if (!c.overlayVisible) return;
        event.preventDefault();
        typed.value = null;
        c.hide(true);
    };
    const down = c.onArrowDownKey;
    c.onArrowDownKey = event => {
        if (c.overlayVisible || props.disabled) return down(event);
        event.preventDefault();
        c.search(event, typed.value ?? "", "dropdown");
    };
});

const box = ref<HTMLElement | null>(null);
const { place, release } = useFloating({ side: "bottom", align: "start", sideOffset: 0, collisionPadding: 10 });
function enter (el: Element) {
    if (box.value) place(box.value, el as HTMLElement);
}
function beforeLeave (el: Element) {
    (el as HTMLElement).dataset["state"] = "closed";
}
/** A press in the list or on a button keeps the focus in the input (and its text, until an item is picked). */
const keepFocus = (event: Event) => event.preventDefault();

// ── The look ────────────────────────────────────────────────────────────────────────────────
const BOX = `border-input dark:bg-input/30 relative flex w-full min-w-0 items-center rounded-lg border bg-card shadow-xs transition-[color,box-shadow] data-[size=default]:h-8 data-[size=sm]:h-7 pointer-coarse:min-h-11 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-3 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50`;
const INPUT = "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground h-full min-w-0 flex-1 self-stretch bg-transparent px-3 py-1 text-base outline-none disabled:pointer-events-none md:text-sm";
const BUTTON = "text-muted-foreground hover:text-foreground flex h-full shrink-0 cursor-default items-center justify-center px-2 outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4";
const CONTENT = "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 min-w-[8rem] overflow-hidden rounded-lg border shadow-md data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1";
const ITEM = `data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground relative flex w-full cursor-default scroll-my-1 items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;
const HEADING = "mt-1 px-2 py-1.5 text-xs font-medium text-muted-foreground empty:hidden [&:not(:first-child)]:mt-2";

// The input's ARIA and test ids go on the input, the rest on the box.
const onInput = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-") || key.startsWith("data-"))));
const onBox = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !(key in onInput.value) && key !== "class")));

/** The leading mark is drawn in the field while it shows the picked item's label. */
const mark = computed(() => (slots.leading && typed.value === null ? picked.value : undefined));

interface OptionContext { context: { option: O; selected: boolean; focused: boolean; disabled: boolean } }

const pt = computed(() => ({
    root: { class: "contents" },
    pcInputText: {
        root: {
            ...onInput.value,
            "data-slot": "combobox-input",
            "aria-controls": open.value ? listId.value : undefined,
            "class": cn(INPUT, mark.value && "ps-2"),
        },
    },
    dropdown: {
        "tabindex": -1,
        "aria-label": toggleText.value,
        "aria-controls": listId.value,
        "data-slot": "combobox-toggle",
        "onMousedown": keepFocus,
        "class": cn(BUTTON, touchTarget),
    },
    overlay: { "data-slot": "combobox-content", "data-state": "open", "onMousedown": keepFocus, "class": CONTENT },
    listContainer: { class: "w-full min-w-(--floating-anchor-width)" },
    // The listbox scrolls, not the panel around it: what the combobox controls is what moves.
    list: { class: "max-h-[min(18rem,calc(var(--floating-available-height)-2px))] overflow-x-hidden overflow-y-auto p-1 outline-none" },
    optionGroup: { "role": "presentation", "aria-hidden": "true", "class": HEADING },
    option: ({ context }: OptionContext) => {
        const { label, description } = context.option;
        const heading = headingOf.value.get(context.option);
        const shown = description ? `${label} ${description}` : label;
        return {
            // What the item shows (WCAG 2.5.3), then its group: a screen reader hears it on every item, the heading itself hidden.
            "aria-label": heading ? `${shown}, ${heading}` : shown,
            "data-slot": "combobox-item",
            "data-state": context.selected ? "checked" : "unchecked",
            "data-highlighted": context.focused ? "" : undefined,
            "data-disabled": context.disabled ? "" : undefined,
            "class": ITEM,
        };
    },
    emptyMessage: { "data-slot": "combobox-empty", "class": "px-2 py-6 text-center text-sm text-muted-foreground" },
    hiddenSearchResult: { class: "sr-only" },
    hiddenSelectedMessage: { class: "sr-only" },
    transition: { onEnter: enter, onBeforeLeave: beforeLeave, onAfterLeave: release },
}));
</script>

<template>
  <div
    ref="box"
    v-bind="onBox"
    :class="cn(BOX, props.class)"
    :data-disabled="disabled ? '' : undefined"
    :data-size="size"
    data-slot="combobox"
  >
    <span
      v-if="mark"
      aria-hidden="true"
      class="pointer-events-none flex shrink-0 items-center ps-3"
    ><slot
      name="leading"
      :option="mark"
      :selected="true"
    /></span>
    <OvAutoComplete
      ref="ov"
      data-key="value"
      :delay="filter ? 0 : 300"
      :disabled="disabled"
      :dropdown="dropdown"
      dropdown-mode="blank"
      :empty-search-message="emptyText"
      :input-id="id"
      :invalid="invalid"
      :model-value="ovValue"
      option-disabled="disabled"
      :option-group-children="grouped ? 'options' : undefined"
      :option-group-label="grouped ? 'heading' : undefined"
      option-label="label"
      :placeholder="placeholder"
      :pt="pt"
      scroll-height="none"
      :show-clear="clearable"
      :suggestions="suggestions"
      unstyled
      @before-hide="open = false"
      @before-show="open = true"
      @blur="onBlur"
      @complete="onComplete"
      @update:model-value="onOvUpdate"
    >
      <template #dropdownicon>
        <ChevronDown
          aria-hidden="true"
          class="opacity-50"
        />
      </template>
      <template #clearicon="{ clearCallback }">
        <button
          :aria-label="clearText"
          :class="cn(BUTTON, touchTarget, !dropdown && 'pe-2.5')"
          data-slot="combobox-clear"
          tabindex="-1"
          type="button"
          @click="clearCallback"
          @mousedown="keepFocus"
        >
          <X aria-hidden="true" />
        </button>
      </template>
      <template #optiongroup="{ option: group }">
        <template v-if="group.heading">
          {{ group.heading }}
        </template>
      </template>
      <template #option="{ option }">
        <span class="absolute right-2 flex size-3.5 items-center justify-center">
          <Check
            v-if="option.value === current"
            aria-hidden="true"
          />
        </span>
        <span
          v-if="slots.leading"
          aria-hidden="true"
          class="flex shrink-0 items-center"
        ><slot
          name="leading"
          :option="option"
          :selected="option.value === current"
        /></span>
        <span class="flex min-w-0 flex-col"><slot
          name="option"
          :option="option"
          :selected="option.value === current"
        ><span class="truncate">{{ option.label }}</span><template v-if="option.description">
          {{ " " }}
        </template><span
          v-if="option.description"
          class="truncate text-xs text-muted-foreground"
        >{{ option.description }}</span></slot></span>
      </template>
    </OvAutoComplete>
  </div>
</template>
