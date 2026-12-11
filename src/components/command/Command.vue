<script setup lang="ts" generic="T extends CommandOption">
import type { HTMLAttributes } from "vue";
import type { CommandGroup, CommandOption } from "./types";
import { Search } from "lucide-vue-next";
import OvListbox from "openvue/listbox";
import { computed, onMounted, ref, useId, watch } from "vue";
import { Kbd, KbdGroup } from "../kbd";
import { cn } from "../../lib/utils";

/**
 * A searchable list (the ⌘K palette's) on OpenVue's Listbox: the search input keeps the focus
 * (`role="combobox"`, `aria-activedescendant` on the highlighted row), ↑/↓ move the highlight,
 * Enter or a click runs the row's `select`. The rows come as `groups`; the highlight goes back to
 * the top row whenever they change. With `filter`, every word typed must be in a row's label or
 * keywords; without it the caller filters on `v-model:query`.
 *
 * OpenVue's own filter input is not used: it is a `searchbox` that reads `KeyboardEvent.code`. Its
 * list never takes the focus here (`tabindex` -1, a press does not move it), so this drives the
 * highlight through the Listbox's focused-option index instead.
 *
 * OpenVue's list is flat (a heading is a row among the options), so it cannot hold the
 * `role="group"` rows reka had, and its pass-through cannot tell one option from another. Each
 * option's accessible name (OpenVue's `aria-label`, from `option-label`) carries its group instead:
 * "Settings, Pages", the row's own text first (SC 2.5.3), then the heading, which is hidden from
 * assistive tech so it is not read twice. A screen reader following `aria-activedescendant` reads
 * the name, so the group is heard on every row; a description (`aria-describedby`) is left out by
 * some, or read only after a pause.
 */
const props = defineProps<{
    groups: CommandGroup<T>[]
    filter?: boolean
    placeholder?: string
    /** The input's accessible name. */
    inputLabel?: string
    /** The list's accessible name. */
    listLabel?: string
    class?: HTMLAttributes["class"]
}>();
const query = defineModel<string>("query", { default: "" });
const slots = defineSlots<{
    /** A row's content between its icon and its shortcut; the label by default. */
    option?: (scope: { option: T }) => unknown
    /** Shown in the list when it has no row; without it, nothing is. */
    empty?: () => unknown
    /** Under the rows, in the list's padding (a "Searching…" line). */
    status?: () => unknown
    /** Under the list (the palette's shortcuts). */
    default?: () => unknown
}>();

const ITEM = `relative flex min-h-9 cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-hidden select-none pointer-coarse:min-h-11 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground`;
/** A group's heading, spaced as the group's own `py-1` was: 4 px above the first, 8 px between groups. */
const HEADING = "mt-1 px-2 py-1.5 text-xs font-medium text-muted-foreground [&:not(:first-child)]:mt-2";

/** The part of OpenVue's Listbox this drives (its instance; the typings leave it out). */
interface ListboxApi {
    focusedOptionIndex: number
    d_value: unknown
    visibleOptions: unknown[]
    findFirstOptionIndex: () => number
    findLastOptionIndex: () => number
    findNextOptionIndex: (index: number) => number
    findPrevOptionIndex: (index: number) => number
    changeFocusedOptionIndex: (event: Event | null, index: number) => void
}

const id = useId();
const listbox = ref<ListboxApi | null>(null);

const words = computed(() => (props.filter ? query.value.trim().toLowerCase().split(/\s+/).filter(Boolean) : []));
const visible = computed(() =>
    props.groups
        .map(g => ({
            heading: g.heading,
            options: words.value.length
                ? g.options.filter(o => {
                    const hay = `${o.label} ${o.keywords ?? ""}`.toLowerCase();
                    return words.value.every(w => hay.includes(w));
                })
                : g.options,
        }))
        .filter(g => g.options.length > 0),
);
/** Each row's accessible name: its own (`ariaLabel`, else the label and the shortcut as the row shows them, so the visible text is in the name), then its group's heading. */
/** Each row's accessible name: its own (`ariaLabel`, else the label and the shortcut), then its group's heading. */
const names = computed(() => {
    const map = new WeakMap<CommandOption, string>();
    for (const g of visible.value) {
        for (const o of g.options) {
            const shortcut = typeof o.shortcut === "string" ? o.shortcut : o.shortcut?.join("");
            map.set(o, `${o.ariaLabel ?? [o.label, shortcut].filter(Boolean).join(" ")}, ${g.heading}`);
        }
    }
    return map;
});
const nameOf = (option: T) => names.value.get(option) ?? option.label;

/** OpenVue's option ids are `<listbox id>_<index>`, the index counting the group headings too. */
const activeId = computed(() => {
    const i = listbox.value?.focusedOptionIndex ?? -1;
    return i >= 0 ? `${id}_${i}` : undefined;
});

function highlightFirst () {
    const lb = listbox.value;
    if (lb) lb.changeFocusedOptionIndex(null, lb.findFirstOptionIndex());
}
// The top row stays highlighted as the rows change under the input.
watch(() => visible.value.map(g => g.options.map(o => o.value).join("\n")).join("\n\n"), highlightFirst, { flush: "post" });
onMounted(highlightFirst);

function run (option: T | null | undefined) {
    if (option && !option.disabled) option.select();
}

function onKeydown (event: KeyboardEvent) {
    const lb = listbox.value;
    if (!lb || event.isComposing) return;
    const i = lb.focusedOptionIndex;
    switch (event.key) {
        case "ArrowDown":
            lb.changeFocusedOptionIndex(event, i === -1 ? lb.findFirstOptionIndex() : lb.findNextOptionIndex(i));
            break;
        case "ArrowUp":
            lb.changeFocusedOptionIndex(event, i === -1 ? lb.findLastOptionIndex() : lb.findPrevOptionIndex(i));
            break;
        case "Enter":
            if (i === -1) return;
            run(lb.visibleOptions[i] as T);
            break;
        default:
            return;
    }
    event.preventDefault();
}

/** A click: OpenVue selects the row. A command list keeps no selection, so a row runs on every press. */
function onChange (event: { value: T | null }) {
    if (listbox.value) listbox.value.d_value = null;
    run(event.value);
}

/** The pointer highlights the row it is over (OpenVue's own hover needs the focus in the list). */
function onHover (event: MouseEvent) {
    const row = (event.target as Element).closest?.('li[role="option"][id]');
    const index = row && !row.hasAttribute("data-disabled") ? Number(row.id.slice(id.length + 1)) : Number.NaN;
    if (Number.isInteger(index)) listbox.value?.changeFocusedOptionIndex(event, index);
}

/** The classes and roles OpenVue's parts take; the empty row only shows with an `empty` slot. */
const passThrough = (withEmpty: boolean) => ({
    listContainer: { "data-slot": "command-list", "class": "max-h-[min(24rem,60dvh)] scroll-py-1 overflow-x-hidden overflow-y-auto p-1" },
    // A press keeps the focus in the input.
    list: { class: "text-foreground outline-hidden [&>li:last-child]:mb-1", onMousedown: (e: MouseEvent) => e.preventDefault(), onMousemove: onHover },
    // Its text is in each of its options' names.
    optionGroup: { "data-slot": "command-group-heading", "role": "presentation", "aria-hidden": "true", "class": HEADING },
    option: ({ context }: { context: { focused: boolean; disabled: boolean } }) => ({
        "data-slot": "command-item",
        "data-highlighted": context.focused ? "" : undefined,
        "data-disabled": context.disabled ? "" : undefined,
        "class": ITEM,
    }),
    emptyMessage: { "data-slot": "command-empty", "role": "status", "class": withEmpty ? "py-6 text-center text-sm text-muted-foreground" : "hidden" },
    hiddenFirstFocusableEl: { class: "hidden" },
    hiddenLastFocusableEl: { class: "hidden" },
    hiddenSelectedMessage: { class: "hidden" },
    hiddenEmptyMessage: { class: "hidden" },
    hiddenFilterResult: { class: "hidden" },
});
</script>

<template>
  <div
    :class="cn('flex h-full w-full flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground', props.class)"
    data-slot="command"
  >
    <div
      class="flex h-12 items-center gap-2 border-b border-border px-3"
      data-slot="command-input-wrapper"
    >
      <Search
        aria-hidden="true"
        class="size-4 shrink-0 text-muted-foreground"
      />
      <input
        v-model="query"
        :aria-activedescendant="activeId"
        aria-autocomplete="list"
        :aria-controls="`${id}_list`"
        aria-expanded="true"
        :aria-label="inputLabel"
        autocomplete="off"
        class="flex h-10 w-full bg-transparent text-base outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        data-slot="command-input"
        :placeholder="placeholder"
        role="combobox"
        type="text"
        @keydown="onKeydown"
      >
    </div>
    <OvListbox
      :id="id"
      ref="listbox"
      :aria-label="listLabel"
      option-disabled="disabled"
      option-group-children="options"
      option-group-label="heading"
      :option-label="nameOf"
      :options="visible"
      :pt="passThrough(!!slots.empty)"
      scroll-height=""
      :tabindex="-1"
      @change="onChange"
    >
      <template #option="{ option }: { option: T }">
        <component
          :is="option.icon"
          v-if="option.icon"
          aria-hidden="true"
        />
        <slot
          name="option"
          :option="option"
        >
          {{ option.label }}
        </slot>
        <!-- A space, so the row's text reads "Companies G C" as its name does (the row is a flex box: no gap drawn). -->
        <template v-if="option.shortcut">
          {{ " " }}
        </template>
        <span
          v-if="option.shortcut"
          class="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
          data-slot="command-shortcut"
        >
          <template v-if="typeof option.shortcut === 'string'">{{ option.shortcut }}</template>
          <KbdGroup v-else><Kbd
            v-for="k in option.shortcut"
            :key="k"
          >{{ k }}</Kbd></KbdGroup>
        </span>
      </template>
      <template #empty>
        <slot name="empty" />
      </template>
    </OvListbox>
    <!-- Pulled up into the list's bottom padding, so it sits where it did inside the list. -->
    <div
      v-if="slots.status"
      class="-mt-1 px-1 pb-1"
      data-slot="command-status"
    >
      <slot name="status" />
    </div>
    <slot />
  </div>
</template>
