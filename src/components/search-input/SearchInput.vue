<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { LoaderCircle, Search, X } from "lucide-vue-next";
import OvInputText from "openvue/inputtext";
import { computed, ref, useAttrs } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn, touchTarget } from "../../lib/utils";

/*
 * A search field: the kit's Input with a magnifier at its start and a ✕ at its end while there is
 * text (what apps kept drawing by hand: TIM's FieldSearch, Atlas' filter bars). OpenVue's InputText
 * is the `<input>`, unstyled; the box around it draws the edge, as PasswordInput's does.
 *
 * - The ✕ is a button with a name (`clear` in the app's locale), in the Tab order, drawn at 24px
 *   with a 44px hit area on touch. It empties the field and puts the focus back in it, so the
 *   reader types the next search at once.
 * - Escape empties a field that has text, and stops there; on an empty field it goes through, so
 *   a dialog or a sheet around the field still closes on it.
 * - `type="search"` (a phone's keyboard shows a search key: `enterkeyhint`), with the browser's
 *   own ✕ hidden: there is one ✕, ours.
 * - `loading` turns the ✕ into a small spinner while results come; it is decorative (the results'
 *   own count or empty state says what happened).
 *
 * Attributes (`id`, `name`, `aria-*`, `autocomplete`) go to the `<input>`; `class` to the box.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: string | null
    defaultValue?: string
    placeholder?: string
    size?: "sm" | "default"
    /** A small spinner in place of the ✕ while the results are on their way. */
    loading?: boolean
    disabled?: boolean
    /** Marks the value as wrong: `aria-invalid` on the input, which draws the red edge. */
    invalid?: boolean
    /** The ✕'s accessible name; by default the app's OpenVue locale (`clear`), else "Clear". */
    clearLabel?: string
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined, defaultValue: undefined, size: "default" });

const emit = defineEmits<{
    "update:modelValue": [value: string]
    /** The field was emptied by its ✕ or by Escape. */
    "clear": []
}>();
const attrs = useAttrs();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue ?? "");
const current = computed(() => (props.modelValue === undefined ? local.value : (props.modelValue ?? "")));

function update (value: string | null | undefined) {
    local.value = value ?? "";
    emit("update:modelValue", local.value);
}

const clearText = useLocaleWord(() => props.clearLabel, "clear", "Clear");
const box = ref<HTMLElement | null>(null);
const input = () => box.value?.querySelector<HTMLInputElement>("input");

function clear () {
    update("");
    emit("clear");
    input()?.focus();
}

/** Escape empties a field with text and stops there; on an empty field it goes on to what is around (a dialog closes). */
function onKeydown (event: KeyboardEvent) {
    if (event.key !== "Escape" || !current.value || props.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    clear();
}

const BOX = cn(
    "border-input dark:bg-input/30 relative flex h-9 pointer-coarse:min-h-11 w-full min-w-0 items-center rounded-lg border bg-card shadow-xs transition-[color,box-shadow] duration-(--motion-fast)",
    "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-3",
    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
    "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
    "data-[size=sm]:h-8",
);
// The browser's own ✕ and the search field's inner padding are taken off: the ✕ is ours.
const INPUT = "h-full min-w-0 flex-1 self-stretch appearance-none bg-transparent pr-2 pl-8 text-base outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed md:text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none";
const CLEAR = `${touchTarget} mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-(--motion-fast) hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:pointer-events-none [&_svg]:size-3.5`;

const pt = computed(() => ({
    root: {
        "autocomplete": "off",
        ...Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style")),
        "type": "search",
        "enterkeyhint": "search",
        "data-slot": "search-input-input",
        "class": INPUT,
    },
}));
</script>

<template>
  <div
    ref="box"
    :class="cn(BOX, props.class)"
    :data-size="size"
    data-slot="search-input"
    :style="attrs.style as HTMLAttributes['style']"
  >
    <Search
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
    <OvInputText
      :aria-invalid="invalid || undefined"
      :disabled="disabled"
      :model-value="current"
      :placeholder="placeholder"
      :pt="pt"
      unstyled
      @keydown="onKeydown"
      @update:model-value="update"
    />
    <span
      v-if="loading"
      aria-hidden="true"
      class="mr-1 inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground"
      data-slot="search-input-spinner"
    >
      <LoaderCircle class="size-3.5 animate-spin" />
    </span>
    <button
      v-else-if="current && !disabled"
      :aria-label="clearText"
      :class="CLEAR"
      data-slot="search-input-clear"
      type="button"
      @click="clear"
    >
      <X />
    </button>
  </div>
</template>
