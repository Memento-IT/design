<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { ChevronDown, ChevronUp, Minus, Plus } from "lucide-vue-next";
import OvInputNumber from "openvue/inputnumber";
import { computed, ref, useAttrs } from "vue";
import { cn, touchTarget } from "../../lib/utils";

/*
 * A field for a number on OpenVue's InputNumber: it formats as the reader types (grouping, a
 * currency, a suffix such as " h"), parses back to a number, and steps with the arrow keys. The
 * box looks like the kit's Input; the text is tabular, so amounts line up in a column.
 *
 * Use: a number typed (hours, an amount, a count, a port), the unit in the field (`suffix`), amounts
 * `align="end"`. Not for an identifier made of digits (a phone number, a postcode): a leading zero
 * or a long number would be changed. Steppers for a small count changed by one or a few, not for a
 * number the reader usually types, such as an amount.
 *
 * What the wrapper changes in OpenVue's behaviour:
 * - `inputmode`: OpenVue asks for the digits-only pad unless `minFractionDigits` is set, so a phone
 *   could not type "1,5 h". Here it is the digits-only pad only when `maxFractionDigits` is 0.
 * - The stepper buttons are ours, in OpenVue's `incrementbutton`/`decrementbutton` slots, driven by
 *   the listeners it hands them: greyed at `min`/`max` (OpenVue only adds a class there), and a
 *   finger's press steps without focusing the field, which would open the phone's keyboard over
 *   them. A mouse press focuses it, as OpenVue does.
 * - The model is a `number` or `null` (cleared), written when the field is left (below). OpenVue
 *   hands back a decimal string for a value a number cannot hold exactly, which this turns into
 *   the nearest number. `min` and `max` clamp when the field is left, as in OpenVue.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: number | null
    defaultValue?: number | null
    /** On the `<input>`, so a `<Label for>` names it. */
    id?: string
    size?: "sm" | "default"
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    invalid?: boolean
    placeholder?: string
    min?: number
    max?: number
    step?: number
    /** `currency` formats with `currency` (an ISO code: `EUR`, `NOK`). */
    mode?: "decimal" | "currency"
    currency?: string
    /** How the currency shows: its `symbol` (€, kr), its `code`, or its `name`. */
    currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name"
    /** Number format's locale (`nb-NO`, `fr-FR`); the browser's when unset. */
    locale?: string
    prefix?: string
    suffix?: string
    useGrouping?: boolean
    minFractionDigits?: number
    maxFractionDigits?: number
    /** Minus and plus buttons inside the field. */
    showButtons?: boolean
    /** `horizontal`: minus at the start, plus at the end. `stacked`: up and down at the end. */
    buttonLayout?: "horizontal" | "stacked"
    /** The text's alignment; `end` for amounts in a column. Centred between horizontal buttons by default. */
    align?: "start" | "center" | "end"
    class?: HTMLAttributes["class"]
}>(), {
    modelValue: undefined,
    defaultValue: undefined,
    size: "default",
    mode: "decimal",
    useGrouping: true,
    step: 1,
    buttonLayout: "horizontal",
    align: undefined,
});

const emit = defineEmits<{ "update:modelValue": [value: number | null] }>();
const attrs = useAttrs();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue ?? null);
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));

/*
 * OpenVue writes its model when the field is left, on Enter, an arrow key or a stepper; while the
 * reader types it formats the text itself and writes nothing. That stays: a model written on every
 * key would come back to OpenVue and reformat the text under the caret ("12," would lose its comma).
 */
function update (value: unknown) {
    const n = value === null || value === undefined || value === "" ? null : Number(value);
    local.value = n;
    emit("update:modelValue", n);
}

const horizontal = computed(() => props.showButtons && props.buttonLayout === "horizontal");
const stacked = computed(() => props.showButtons && props.buttonLayout === "stacked");
const align = computed(() => props.align ?? (horizontal.value ? "center" : "start"));
const atMin = computed(() => props.min != null && current.value != null && current.value <= props.min);
const atMax = computed(() => props.max != null && current.value != null && current.value >= props.max);

// The phone's number pad: digits only when the number cannot have a fraction.
const inputmode = computed(() => (props.maxFractionDigits === 0 ? "numeric" : "decimal"));

const ROOT = cn(
    "border-input dark:bg-input/30 flex h-8 pointer-coarse:min-h-11 w-full min-w-0 items-center rounded-lg border bg-card shadow-xs transition-[color,box-shadow]",
    "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-3",
    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
    "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
    "data-[size=sm]:h-7",
);
const INPUT = "h-full min-w-0 flex-1 self-stretch bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed md:text-sm";
const STEP = `${touchTarget} inline-flex shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none`;

const pt = computed(() => ({
    root: {
        "data-slot": "number-input",
        "data-size": props.size,
        "data-buttons": props.showButtons ? props.buttonLayout : undefined,
        "style": attrs.style,
        "class": cn(
            ROOT,
            // Stacked: up over down at the end; on a finger, side by side, 44px apart (two halves of a 32px box are too small to aim at).
            stacked.value && "grid grid-cols-[1fr_auto] grid-rows-2 pr-0.5 pointer-coarse:grid-cols-[1fr_auto_auto] pointer-coarse:grid-rows-1 pointer-coarse:gap-1",
            horizontal.value && "gap-1 px-1",
            props.class,
        ),
    },
    pcInputText: {
        root: {
            ...Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style")),
            "inputmode": (attrs.inputmode as string | undefined) ?? inputmode.value,
            "data-slot": "number-input-input",
            "class": cn(
                INPUT,
                horizontal.value && "px-1",
                stacked.value && "row-span-2 pointer-coarse:row-span-1",
                align.value === "center" && "text-center",
                align.value === "end" && "text-right",
            ),
        },
    },
}));

/** What OpenVue's button slots hand over at runtime (its typings name them `onMousedown`, …, which they are not). */
interface Listeners {
    mousedown: (event: MouseEvent) => void
    keydown: (event: KeyboardEvent) => void
    keyup: () => void
}

/**
 * A press on a stepper. A mouse goes through OpenVue's own handler (it focuses the field, steps,
 * repeats while held). A finger or a pen steps through the keyboard path instead (Enter on the
 * button: step and repeat, no focus), so the phone's keyboard stays closed; `preventDefault` stops
 * the mouse events a browser would fire after the touch.
 */
function press (event: PointerEvent, slotListeners: unknown, blocked: boolean) {
    const listeners = slotListeners as Listeners;
    if (blocked || props.disabled || props.readonly || event.button !== 0) return;
    if (event.pointerType === "mouse") return listeners.mousedown(event);
    event.preventDefault();
    listeners.keydown(new KeyboardEvent("keydown", { code: "Enter" }));
}
/** The press ends: OpenVue stops repeating the step. */
const release = (slotListeners: unknown) => (slotListeners as Listeners).keyup();
</script>

<template>
  <OvInputNumber
    :currency="currency"
    :currency-display="currencyDisplay"
    :disabled="disabled"
    :input-id="id"
    :invalid="invalid"
    :locale="locale"
    :max="max"
    :max-fraction-digits="maxFractionDigits"
    :min="min"
    :min-fraction-digits="minFractionDigits"
    :mode="mode"
    :model-value="current"
    :placeholder="placeholder"
    :prefix="prefix"
    :pt="pt"
    :readonly="readonly"
    :required="required"
    :step="step"
    :suffix="suffix"
    unstyled
    :use-grouping="useGrouping"
    @update:model-value="update"
  >
    <template
      v-if="showButtons"
      #incrementbutton="{ listeners }"
    >
      <button
        aria-hidden="true"
        :class="cn(STEP, horizontal
          ? 'size-6'
          : 'col-start-2 row-start-1 h-full w-6 rounded-b-none pointer-coarse:col-start-3 pointer-coarse:h-9 pointer-coarse:w-10 pointer-coarse:rounded-md')"
        data-slot="number-input-increment"
        :disabled="disabled || atMax"
        tabindex="-1"
        type="button"
        @contextmenu.prevent
        @mousedown.prevent
        @pointercancel="release(listeners)"
        @pointerdown="press($event, listeners, atMax)"
        @pointerleave="release(listeners)"
        @pointerup="release(listeners)"
      >
        <Plus
          v-if="horizontal"
          class="size-4"
        />
        <template v-else>
          <ChevronUp class="size-3.5 pointer-coarse:hidden" />
          <Plus class="hidden size-4 pointer-coarse:block" />
        </template>
      </button>
    </template>
    <template
      v-if="showButtons"
      #decrementbutton="{ listeners }"
    >
      <button
        aria-hidden="true"
        :class="cn(STEP, horizontal
          ? 'order-first size-6'
          : 'col-start-2 row-start-2 h-full w-6 rounded-t-none pointer-coarse:row-start-1 pointer-coarse:h-9 pointer-coarse:w-10 pointer-coarse:rounded-md')"
        data-slot="number-input-decrement"
        :disabled="disabled || atMin"
        tabindex="-1"
        type="button"
        @contextmenu.prevent
        @mousedown.prevent
        @pointercancel="release(listeners)"
        @pointerdown="press($event, listeners, atMin)"
        @pointerleave="release(listeners)"
        @pointerup="release(listeners)"
      >
        <Minus
          v-if="horizontal"
          class="size-4"
        />
        <template v-else>
          <ChevronDown class="size-3.5 pointer-coarse:hidden" />
          <Minus class="hidden size-4 pointer-coarse:block" />
        </template>
      </button>
    </template>
  </OvInputNumber>
</template>
