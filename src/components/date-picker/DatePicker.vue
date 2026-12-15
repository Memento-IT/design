<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { DatePickerValue } from ".";
import { useEventListener } from "@vueuse/core";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock } from "lucide-vue-next";
import OvDatePicker from "openvue/datepicker";
import { computed, nextTick, onMounted, ref, useAttrs, useTemplateRef, watch, type VNode } from "vue";
import { useFloating } from "../../lib/floating";
import { cn, touchTarget } from "../../lib/utils";
import { buttonVariants } from "../button";

/*
 * A date field on OpenVue's DatePicker: the field (drawn as `Input`, a calendar button at its end)
 * and the calendar it opens. OpenVue gives the behaviour (the views, the keyboard, the locale's
 * month and day names, ARIA), the classes below the look. The panel opens under the field and flips
 * above it when there is no room (`useFloating`); OpenVue would only put it below and close it when
 * the page scrolls. `inline` draws the calendar alone, `timeOnly` a time field (hour and minute).
 *
 * It opens on a press (the field or its button) or ArrowDown, not when the field takes the focus
 * (OpenVue's `showOnFocus`): a dialog that focuses its first field would otherwise open with the
 * calendar over it.
 *
 * A typed text that is not a date it can take (31/02/2027, a day outside `minDate`/`maxDate`) is
 * kept when the field is left, marked `aria-invalid` and reported (`update:invalid`), so a form can
 * stop its submit; OpenVue would put the last date back without a word. The model keeps the last
 * date it could take until a date is typed or picked.
 *
 * The month and day names, the first day of the week and the default format are OpenVue's locale,
 * the app's: `useCalendarLocale` (src/lib/locale.ts) fills them for a language.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: DatePickerValue
    defaultValue?: DatePickerValue
    /** On the input, so a `<Label for>` names it. */
    id?: string
    size?: "sm" | "default"
    invalid?: boolean
    disabled?: boolean
    required?: boolean
    name?: string
    placeholder?: string
    /** OpenVue's format (`dd/mm/yy`, `mm/yy`, `MM yy`, `yy`); the locale's by default. */
    dateFormat?: string
    /** What a pick is: a day, a month or a year. */
    view?: "date" | "month" | "year"
    /** `range`: a period, two dates. */
    selectionMode?: "single" | "multiple" | "range"
    minDate?: Date
    maxDate?: Date
    /** Today and Clear under the calendar (the locale's words). */
    showButtonBar?: boolean
    /** `false`: the date is only picked, never typed. */
    manualInput?: boolean
    /** The calendar alone, in the page, without the field. */
    inline?: boolean
    /** A time field: hours and minutes, no calendar. */
    timeOnly?: boolean
    hourFormat?: "12" | "24"
    stepMinute?: number
    class?: HTMLAttributes["class"]
}>(), {
    modelValue: undefined,
    defaultValue: undefined,
    size: "default",
    view: "date",
    selectionMode: "single",
    manualInput: true,
    hourFormat: "24",
    stepMinute: 1,
});

const emit = defineEmits<{
    "update:modelValue": [value: DatePickerValue]
    /** `true` once the field is left holding a text that is not a date it can take; `false` once it holds one again (or nothing). */
    "update:invalid": [invalid: boolean]
}>();
const attrs = useAttrs();

/** The part of OpenVue's DatePicker instance this drives. */
interface PickerInstance {
    $el: HTMLElement
    input?: HTMLInputElement
    overlayVisible: boolean
    alignOverlay: () => void
    bindScrollListener: () => void
    bindResizeListener: () => void
    parseValue: (text: string) => unknown
    isValidSelection: (value: unknown) => boolean
}
const picker = useTemplateRef<PickerInstance>("picker");

// ── A text that is not a date ───────────────────────────────────────────────────────────────
/** The field holds a text it cannot take (and shows it, marked invalid). */
const badText = ref(false);
/** That text: not reactive, so editing it does not render the field again under the caret. */
let kept: string | null = null;
/** What was typed since the field last showed a date; `null` while it does. */
let draft: string | null = null;

/** Whether OpenVue reads the text as a date it can take: nothing typed is fine too. */
function takes (text: string): boolean {
    const p = picker.value;
    if (!p || !text.trim()) return true;
    try {
        return p.isValidSelection(p.parseValue(text));
    } catch {
        return false;
    }
}

function markBad (text: string | null) {
    kept = text;
    if (badText.value === (text !== null)) return;
    badText.value = text !== null;
    emit("update:invalid", badText.value);
}

function onFieldInput (event: Event) {
    draft = (event.target as HTMLInputElement).value;
    if (!badText.value) return;
    if (takes(draft)) markBad(null);
    else kept = draft;
}

function onFieldBlur (event: Event) {
    const field = event.target as HTMLInputElement;
    const text = draft;
    draft = null;
    if (text === null) return;
    if (takes(text)) return markBad(null);
    markBad(text);
    // OpenVue writes the last date back when the field is left (before or after this): the text stays.
    field.value = text;
    void nextTick(() => {
        if (kept === text) field.value = text;
    });
}

/** OpenVue's field is drawn again with the last date (a prop changed): the kept text goes back in. */
function onFieldUpdated (vnode: VNode) {
    const field = vnode.el as HTMLInputElement | null;
    if (field && kept !== null && field.value !== kept) field.value = kept;
}

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref<DatePickerValue>(props.defaultValue ?? null);
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));
function update (value: DatePickerValue | undefined) {
    // A date typed, picked, today or cleared: the field shows it.
    draft = null;
    markBad(null);
    local.value = value ?? null;
    emit("update:modelValue", value ?? null);
}
// The app set another date: the field shows it. By its time, so a parent that hands a new `Date`
// of the same day on every render does not wipe the kept text.
const stamp = (value: DatePickerValue | undefined) => JSON.stringify(Array.isArray(value) ? value.map(d => d?.getTime() ?? null) : value?.getTime() ?? value);
watch(() => stamp(props.modelValue), () => {
    draft = null;
    markBad(null);
});

onMounted(() => {
    const p = picker.value;
    if (!p) return;
    // OpenVue's own placement (below, a fixed width) and its closing on scroll and resize would fight
    // `useFloating`, which keeps the panel on the field while the page moves.
    p.alignOverlay = () => {};
    p.bindScrollListener = () => {};
    p.bindResizeListener = () => {};
});

function open () {
    const p = picker.value;
    if (p && !props.disabled && !p.overlayVisible) p.overlayVisible = true;
}

// Escape closes the panel and goes back to the field, and nothing else sees it: not the sheet or
// dialog the field sits in (OpenVue's own handlers read `event.code` only, and some miss it).
// On the window, in the capture phase, before any layer's listener on the document.
useEventListener(window, "keydown", (event: KeyboardEvent) => {
    const p = picker.value;
    if (event.key !== "Escape" || props.inline || !p?.overlayVisible) return;
    event.preventDefault();
    event.stopPropagation();
    // Focus first: the field opens the panel when it takes the focus.
    p.input?.focus({ preventScroll: true });
    p.overlayVisible = false;
}, { capture: true });

// Under the field, start-aligned, 4px below it, 8px from the viewport's edges.
const floating = useFloating({ side: "bottom", align: "start", sideOffset: 4, collisionPadding: 8 });
function enter (el: Element) {
    if (props.inline || !picker.value) return;
    const panel = el as HTMLElement;
    panel.style.top = "";
    panel.dataset["state"] = "open";
    floating.place(picker.value.$el, panel);
}
function beforeLeave (el: Element) {
    (el as HTMLElement).dataset["state"] = "closed";
}

// The field's ARIA and test ids go on the input, the rest on the box (inline, all on the box).
const onInput = computed(() => (props.inline
    ? {}
    : Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-") || key.startsWith("data-")))));
const onRoot = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !(key in onInput.value) && key !== "class")));

const FIELD = "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input pointer-coarse:min-h-11 w-full min-w-0 rounded-lg border bg-card pl-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none read-only:cursor-pointer disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive";
const TRIGGER = "absolute right-1 inline-flex cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4";
const SURFACE = "rounded-lg border p-3 outline-hidden";
const POPUP = "bg-popover text-popover-foreground shadow-md max-w-(--floating-available-width) origin-(--floating-transform-origin) data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2";
const INLINE = "bg-card text-card-foreground w-fit max-w-full";
/** Day, month and year cells: square-cornered tiles, a tint on hover, the ring on keyboard focus. */
const CELL = "relative flex cursor-pointer items-center justify-center rounded-md text-sm outline-none select-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";
const FILLED = "bg-primary text-primary-foreground hover:bg-primary/90";
const DISABLED = "pointer-events-none cursor-default opacity-50";
/** The grid's width: seven 32px days, 40px on a finger; the month and year views keep it. */
const GRID_WIDTH = "w-56 pointer-coarse:w-70";

const ghostIcon = buttonVariants({ variant: "ghost", size: "icon-sm" });
const ghostSmall = buttonVariants({ variant: "ghost", size: "sm" });

interface DateMeta { day: number; month: number; year: number; today: boolean; otherMonth: boolean; selectable: boolean }
interface DayContext { context: { date: DateMeta; today: boolean; otherMonth: boolean; selected: boolean; disabled: boolean } }
interface ViewContext { context: { selected: boolean; disabled: boolean } }

const sameDay = (d: Date | null | undefined, m: DateMeta) => !!d && d.getFullYear() === m.year && d.getMonth() === m.month && d.getDate() === m.day;

/** Before `minDate` or after `maxDate`: another month's day can be both muted and out of reach. */
function outOfRange (m: DateMeta): boolean {
    const startOfDay = new Date(m.year, m.month, m.day);
    const endOfDay = new Date(m.year, m.month, m.day, 23, 59, 59, 999);
    return (!!props.minDate && endOfDay < props.minDate) || (!!props.maxDate && startOfDay > props.maxDate);
}

/** Where a day sits in the picked period: an end (filled) or between (the band). */
function rangePart (m: DateMeta): "start" | "end" | "both" | "middle" | undefined {
    const value = current.value;
    if (props.selectionMode !== "range" || !Array.isArray(value) || !value[0]) return undefined;
    const [start, end] = value as (Date | null)[];
    const isStart = sameDay(start, m);
    const isEnd = sameDay(end, m);
    if (isStart && (isEnd || !end)) return "both";
    if (isStart) return "start";
    if (isEnd) return "end";
    return undefined;
}

const pt = computed(() => ({
    root: {
        ...onRoot.value,
        "data-slot": "date-picker",
        "data-size": props.size,
        "class": cn(props.inline ? "inline-block max-w-full" : "relative flex w-full items-center", props.class),
    },
    pcInputText: {
        root: {
            ...onInput.value,
            "data-slot": "date-picker-input",
            "onClick": open,
            "onInput": onFieldInput,
            "onBlur": onFieldBlur,
            "onVnodeUpdated": onFieldUpdated,
            "class": cn(FIELD, props.size === "sm" ? "h-7 pr-8" : "h-8 pr-9"),
        },
    },
    dropdown: {
        "data-slot": "date-picker-trigger",
        "class": cn(touchTarget, TRIGGER, props.size === "sm" ? "size-5 [&_svg]:size-3.5" : "size-6"),
    },
    panel: {
        "data-slot": "date-picker-content",
        "class": cn(SURFACE, props.inline ? INLINE : POPUP),
    },
    // The header spans the grid's width in every view (the month and year grids are not inside it).
    calendarContainer: { class: cn("flex", GRID_WIDTH) },
    calendar: { class: "flex flex-1 flex-col" },
    header: { class: "flex items-center justify-between gap-1" },
    pcPrevButton: { root: { class: ghostIcon } },
    pcNextButton: { root: { class: ghostIcon } },
    title: { class: "flex items-center" },
    // Named by what they show ("December", "2026"), as WCAG 2.5.3 wants, not by OpenVue's
    // "Choose Month" / "Choose Year", which leave the visible text out.
    selectMonth: { "aria-label": undefined, "class": cn(ghostSmall, "px-2 text-sm") },
    selectYear: { "aria-label": undefined, "class": cn(ghostSmall, "px-2 text-sm") },
    decade: { class: "px-2 text-sm font-medium" },
    dayView: { class: cn("mt-2 border-separate border-spacing-x-0 border-spacing-y-0.5", GRID_WIDTH) },
    tableHeaderCell: { class: "p-0 pb-1 text-center font-normal" },
    weekDay: { class: "text-xs text-muted-foreground" },
    dayCell: ({ context }: DayContext) => {
        const part = rangePart(context.date);
        const between = props.selectionMode === "range" && context.selected && !part;
        return {
            // The day inside is the grid's cell (it takes the focus and carries `aria-selected`).
            "role": "presentation",
            "aria-label": undefined,
            "data-range": between ? "middle" : part,
            "class": cn(
                "p-0",
                between && "bg-accent first:rounded-l-md last:rounded-r-md",
                part === "start" && "bg-accent rounded-l-md",
                part === "end" && "bg-accent rounded-r-md",
            ),
        };
    },
    day: ({ context }: DayContext) => {
        const part = rangePart(context.date);
        const filled = context.selected && (props.selectionMode !== "range" || !!part);
        return {
            "role": "gridcell",
            // OpenVue's keyboard reads these (the first focus on the picked day, arrows past the
            // days that cannot be picked), but this version no longer writes them on a day.
            "data-p-selected": context.selected,
            "data-p-disabled": context.disabled,
            "data-today": context.today ? "" : undefined,
            "data-selected": filled ? "" : undefined,
            "class": cn(
                CELL,
                "mx-auto size-8 pointer-coarse:size-10",
                context.otherMonth && "text-muted-foreground",
                context.today && "font-semibold after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current",
                filled && FILLED,
                // Another month's days cannot be picked; muted is enough for them, unless out of range too.
                context.disabled && (context.otherMonth && !outOfRange(context.date) ? "pointer-events-none cursor-default" : DISABLED),
            ),
        };
    },
    monthView: { class: cn("mt-2 grid grid-cols-3 gap-1", GRID_WIDTH) },
    yearView: { class: cn("mt-2 grid grid-cols-2 gap-1", GRID_WIDTH) },
    month: ({ context }: ViewContext) => ({
        class: cn(CELL, "h-9 pointer-coarse:h-11", context.selected && FILLED, context.disabled && DISABLED),
    }),
    year: ({ context }: ViewContext) => ({
        class: cn(CELL, "h-9 pointer-coarse:h-11", context.selected && FILLED, context.disabled && DISABLED),
    }),
    timePicker: { class: "flex items-center justify-center gap-1" },
    hourPicker: { class: "flex flex-col items-center gap-1" },
    minutePicker: { class: "flex flex-col items-center gap-1" },
    secondPicker: { class: "flex flex-col items-center gap-1" },
    ampmPicker: { class: "flex flex-col items-center gap-1" },
    hour: { class: "w-10 text-center text-base font-medium tabular-nums" },
    minute: { class: "w-10 text-center text-base font-medium tabular-nums" },
    second: { class: "w-10 text-center text-base font-medium tabular-nums" },
    ampm: { class: "w-10 text-center text-sm font-medium" },
    separatorContainer: { class: "flex items-center" },
    separator: { class: "text-base text-muted-foreground" },
    pcIncrementButton: { root: { class: ghostIcon } },
    pcDecrementButton: { root: { class: ghostIcon } },
    buttonbar: { class: "mt-2 flex items-center justify-between gap-2 border-t pt-2" },
    pcTodayButton: { root: { class: ghostSmall } },
    pcClearButton: { root: { class: ghostSmall } },
    hiddenSelectedDay: { class: "sr-only" },
    hiddenMonth: { class: "sr-only" },
    hiddenYear: { class: "sr-only" },
    hiddenTime: { class: "sr-only" },
    // Our own name: a styled app's preset animates OpenVue's (`p-anchored-overlay`) over our motion.
    transition: { name: "date-picker", onEnter: enter, onBeforeLeave: beforeLeave, onAfterLeave: () => floating.release() },
}));
</script>

<template>
  <OvDatePicker
    ref="picker"
    :date-format="dateFormat"
    :disabled="disabled"
    :hour-format="hourFormat"
    :inline="inline"
    :input-id="id"
    :invalid="invalid || badText"
    :manual-input="manualInput"
    :max-date="maxDate"
    :min-date="minDate"
    :model-value="current"
    :name="name"
    :placeholder="placeholder"
    :pt="pt"
    :required="required"
    :selection-mode="selectionMode"
    :show-button-bar="showButtonBar"
    show-icon
    :show-on-focus="false"
    :step-minute="stepMinute"
    :time-only="timeOnly"
    unstyled
    :view="view"
    @update:model-value="update"
  >
    <template #dropdownicon>
      <Clock
        v-if="timeOnly"
        aria-hidden="true"
      />
      <CalendarDays
        v-else
        aria-hidden="true"
      />
    </template>
    <template #previcon>
      <ChevronLeft aria-hidden="true" />
    </template>
    <template #nexticon>
      <ChevronRight aria-hidden="true" />
    </template>
    <template #incrementicon>
      <ChevronUp aria-hidden="true" />
    </template>
    <template #decrementicon>
      <ChevronDown aria-hidden="true" />
    </template>
  </OvDatePicker>
</template>
