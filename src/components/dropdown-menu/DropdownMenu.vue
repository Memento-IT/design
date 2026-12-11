<script setup lang="ts">
import type { MenuItem } from "openvue/menuitem";
import type { Component, HTMLAttributes, Ref } from "vue";
import type {
    DropdownMenuAction,
    DropdownMenuCheckbox,
    DropdownMenuEntry,
    DropdownMenuItemSlotProps,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioOption,
} from ".";
import type { Align, Side } from "../../lib/floating";
import { unrefElement, useEventListener, useVModel } from "@vueuse/core";
import { Check, Circle } from "lucide-vue-next";
import OvMenu from "openvue/menu";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";
import { RouterLink } from "vue-router";
import { cn } from "../../lib/utils";
import { useFloating } from "../../lib/floating";
import { Slot } from "../../lib/slot";
import { blockOutsidePointer } from "./modal";

/**
 * A menu off a trigger, from a list of entries (see `index.ts`). The trigger is the one child of
 * the default slot, lent the menu's behaviour as `as-child` did. OpenVue's popup `Menu` owns the
 * list: arrow keys, Home/End, Enter/Space, Escape, Tab, outside click, ARIA. This wrapper adds
 * reka's: placement on any side (`useFloating`), the page blocked while it is open (`modal`),
 * typeahead, Escape that leaves the sheet it was opened from open, focus back to the trigger.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    items: DropdownMenuEntry[]
    open?: boolean
    defaultOpen?: boolean
    /** While open, nothing behind the menu takes hover or clicks; `false` leaves the page live. */
    modal?: boolean
    side?: Side
    sideOffset?: number
    align?: Align
    alignOffset?: number
    collisionPadding?: number
    /** Classes for the panel (its width). Other attributes go on the panel too. */
    contentClass?: HTMLAttributes["class"]
    disabled?: boolean
}>(), {
    open: undefined,
    defaultOpen: false,
    modal: true,
    side: "bottom",
    sideOffset: 4,
    align: "center",
    alignOffset: 0,
    collisionPadding: 0,
});
const emit = defineEmits<{ "update:open": [value: boolean] }>();
defineSlots<{
    /** The trigger: one element or component. */
    default?: (props: { open: boolean }) => unknown
    /** A row's content (icon, label, shortcut by default). */
    item?: (props: DropdownMenuItemSlotProps) => unknown
    /** A label row's content. */
    label?: (props: { item: DropdownMenuLabel }) => unknown
}>();

const open = useVModel(props, "open", emit, { passive: true, defaultValue: props.defaultOpen }) as Ref<boolean>;
const triggerId = `dropdown-menu-trigger-${useId()}`;
const contentId = `dropdown-menu-content-${useId()}`;
/** Opened from the keyboard: the first item is highlighted, as reka did. */
const viaKeyboard = ref(false);
function setOpen (value: boolean, keyboard = false) {
    viaKeyboard.value = value && keyboard;
    open.value = value;
}

/** The parts of OpenVue's `Menu` instance this wrapper drives. */
interface MenuInstance {
    overlayVisible: boolean
    focused: boolean
    focusedOptionIndex: string | number
    focusedOptionId: string | null
    container: HTMLElement | null
    show: (event: Event | null, target: HTMLElement) => void
    hide: () => void
    changeFocusedOptionIndex: (index: number) => void
    unbindScrollListener: () => void
    unbindResizeListener: () => void
}
const menu = useTemplateRef<MenuInstance>("menu");
const triggerSlot = useTemplateRef<InstanceType<typeof Slot>>("triggerSlot");
/** The element that opened it last (a component's root may be a fragment), or the slot's own. */
let pressed: HTMLElement | null = null;
function trigger (): HTMLElement | null {
    if (pressed?.isConnected) return pressed;
    const el = unrefElement(triggerSlot.value as never) as unknown;
    return el instanceof HTMLElement ? el : document.getElementById(triggerId);
}

// ── The rows ────────────────────────────────────────────────────────────────────────────────
// The entries, flattened: OpenVue's `Menu` is one list. Items become its items, labels its empty
// groups (a `role="none"` row outside the arrow-key walk), separators its separators.

type Row =
  | { kind: "item"; entry: DropdownMenuAction }
  | { kind: "checkbox"; entry: DropdownMenuCheckbox }
  | { kind: "radio"; entry: DropdownMenuRadioOption<string | number>; group: DropdownMenuRadioGroup<string | number> }
  | { kind: "label"; entry: DropdownMenuLabel }
  | { kind: "separator" };
type ItemRow = Extract<Row, { kind: "item" | "checkbox" | "radio" }>;
/** OpenVue's model item; the row rides under its own key, so OpenVue reads nothing else from it. */
interface ModelItem extends MenuItem { row: Row; index: number }

function flatten (entries: DropdownMenuEntry[], out: Row[] = []): Row[] {
    for (const entry of entries) {
        if ("separator" in entry) out.push({ kind: "separator" });
        else if ("items" in entry) {
            if (entry.label) out.push({ kind: "label", entry: { type: "label", label: entry.label, key: entry.key, class: entry.class, testid: entry.testid, attrs: entry.attrs } });
            flatten(entry.items, out);
        } else if (entry.type === "label") out.push({ kind: "label", entry });
        else if (entry.type === "checkbox") out.push({ kind: "checkbox", entry });
        else if (entry.type === "radio") {
            const group = entry as DropdownMenuRadioGroup<string | number>;
            for (const option of group.options) out.push({ kind: "radio", entry: option, group });
        } else out.push({ kind: "item", entry });
    }
    return out;
}

const model = computed<ModelItem[]>(() =>
    flatten(props.items).map((row, index) =>
        row.kind === "separator"
            ? { row, index, separator: true }
            : row.kind === "label"
                ? { row, index, items: [] }
                : { row, index, disabled: row.entry.disabled || undefined },
    ),
);

/** OpenVue's id for a row's `<li>`; the item inside takes it with `_mi`. */
const rowId = (item: ModelItem) => `${contentId}_${item.index}`;
const asModel = (item: unknown) => item as ModelItem;
const asItem = (item: unknown) => (item as ModelItem).row as ItemRow;
const asLabel = (item: unknown) => ((item as ModelItem).row as Extract<Row, { kind: "label" }>).entry;

function checked (row: ItemRow): boolean | "indeterminate" | undefined {
    if (row.kind === "checkbox") return row.entry.checked;
    if (row.kind === "radio") return row.group.value === row.entry.value;
    return undefined;
}

const ITEM = `relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm pointer-coarse:min-h-11 outline-hidden select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive-foreground data-[variant=destructive]:data-[highlighted]:bg-destructive/10 data-[variant=destructive]:data-[highlighted]:text-destructive-foreground dark:data-[variant=destructive]:data-[highlighted]:bg-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[variant=destructive]:*:[svg]:text-destructive!`;
const CHOICE = `data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-md py-1.5 pointer-coarse:min-h-11 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`;

/** The row's element: a `RouterLink`, an `<a>` or a `<div>`. */
function tag (row: ItemRow): string | Component {
    if (row.kind !== "item") return "div";
    return row.entry.to !== undefined ? RouterLink : row.entry.href !== undefined ? "a" : "div";
}

/** The row's attributes, as reka's items had them. */
function rowAttrs (item: ModelItem, row: ItemRow): Record<string, unknown> {
    const { entry } = row;
    const state = checked(row);
    const disabled = entry.disabled === true;
    const base: Record<string, unknown> = {
        ...entry.attrs,
        "id": `${rowId(item)}_mi`,
        "tabindex": -1,
        "aria-disabled": disabled || undefined,
        "data-disabled": disabled ? "" : undefined,
        "data-highlighted": menu.value?.focusedOptionId === rowId(item) ? "" : undefined,
        "data-testid": entry.testid,
    };
    if (row.kind === "item") {
        return {
            ...base,
            "role": "menuitem",
            "data-slot": "dropdown-menu-item",
            "data-inset": row.entry.inset ? "" : undefined,
            "data-variant": row.entry.variant ?? "default",
            // A RouterLink's own href is its route's: an `href` key, even undefined, would replace it.
            ...(row.entry.to !== undefined ? { to: row.entry.to } : row.entry.href !== undefined ? { href: row.entry.href } : {}),
            "target": row.entry.target,
            "rel": row.entry.rel,
            "class": cn(ITEM, entry.class),
        };
    }
    return {
        ...base,
        "role": row.kind === "checkbox" ? "menuitemcheckbox" : "menuitemradio",
        "data-slot": row.kind === "checkbox" ? "dropdown-menu-checkbox-item" : "dropdown-menu-radio-item",
        "aria-checked": state === "indeterminate" ? "mixed" : state === true,
        "data-state": state === "indeterminate" ? "indeterminate" : state ? "checked" : "unchecked",
        "class": cn(CHOICE, entry.class),
    };
}

function slotProps (item: ModelItem, row: ItemRow): DropdownMenuItemSlotProps {
    return { item: row.entry, checked: checked(row), highlighted: menu.value?.focusedOptionId === rowId(item) };
}

// ── Selection ───────────────────────────────────────────────────────────────────────────────
// OpenVue closes the menu on its row's click (bubble). The row's action runs first, in the
// capture phase; `keepOpen` stops the click there, so the menu stays open, as reka's
// `preventDefault()` on `select` did.
function onRowClickCapture (event: MouseEvent, item: ModelItem) {
    const row = item.row;
    if (row.kind === "label" || row.kind === "separator" || row.entry.disabled) return;
    let keepOpen: boolean | undefined;
    if (row.kind === "item") {
        row.entry.select?.(event);
        keepOpen = row.entry.keepOpen;
    } else if (row.kind === "checkbox") {
        row.entry.onUpdate(row.entry.checked === "indeterminate" ? true : !row.entry.checked);
        keepOpen = row.entry.keepOpen;
    } else {
        row.group.onUpdate(row.entry.value);
        keepOpen = row.group.keepOpen;
    }
    if (keepOpen) event.stopPropagation();
}
// Enter and Space click the `<li>` itself, whose handler is on its child: pass it on to the item
// (a link then follows its href).
function onRowClick (event: MouseEvent) {
    const row = event.currentTarget as HTMLElement;
    if (event.target === row) row.querySelector<HTMLElement>("[role^='menuitem']")?.click();
}

// ── The trigger ─────────────────────────────────────────────────────────────────────────────
// As reka: a primary click toggles; Enter and Space toggle, ArrowDown opens, from the keyboard
// (the first item is then highlighted). The keys' default is prevented, so Enter's own click does
// not toggle it back.
function onTriggerClick (event: MouseEvent) {
    if (event.defaultPrevented || props.disabled || event.button !== 0 || event.ctrlKey) return;
    pressed = event.currentTarget as HTMLElement;
    setOpen(!open.value);
}
function onTriggerKeydown (event: KeyboardEvent) {
    if (props.disabled || event.defaultPrevented) return;
    if (!["Enter", " ", "ArrowDown"].includes(event.key)) return;
    pressed = event.currentTarget as HTMLElement;
    setOpen(event.key === "ArrowDown" ? true : !open.value, true);
    event.preventDefault();
}

// ── Opening and closing ─────────────────────────────────────────────────────────────────────
function sync (value: boolean) {
    const m = menu.value;
    const anchor = trigger();
    if (!m) return;
    if (value && !m.overlayVisible && anchor) m.show(null, anchor);
    else if (!value && m.overlayVisible) m.hide();
}
watch(open, sync, { flush: "post" });
onMounted(() => sync(open.value));

// Placed by `useFloating` (see Position below).
const floating = useFloating(() => ({
    side: props.side,
    align: props.align,
    sideOffset: props.sideOffset,
    alignOffset: props.alignOffset,
    collisionPadding: props.collisionPadding,
}));

let unblock: (() => void) | undefined;
const release = () => {
    unblock?.();
    unblock = undefined;
};
onBeforeUnmount(release);

// However OpenVue closed it (an item, outside click, Escape, Tab), the state follows. Synchronous,
// while the list still holds the focus: closed from inside (an item, a v-model), or by a click on
// the blocked page of a modal menu, the focus goes back to the trigger, as in reka; a click outside
// a non-modal one leaves it where it went.
watch(() => menu.value?.overlayVisible, (visible, was) => {
    if (visible) {
        if (props.modal && !unblock) unblock = blockOutsidePointer();
        return;
    }
    if (!was) return;
    release();
    floating.release();
    const active = document.activeElement;
    const inside = active && menu.value?.container?.contains(active);
    if (inside || (props.modal && (!active || active === document.body))) trigger()?.focus({ preventScroll: true });
    if (open.value) setOpen(false);
}, { flush: "sync" });

// reka listened for Escape on the document; OpenVue only on its list. Marked handled, in the
// capture phase, so the sheet or dialog the menu was opened from (our layers skip a prevented
// Escape) stays open.
useEventListener(document, "keydown", (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open.value) return;
    event.preventDefault();
    setOpen(false);
    trigger()?.focus({ preventScroll: true });
}, { capture: true }); // before the dialog's own document listener, opened earlier

// ── Typeahead ───────────────────────────────────────────────────────────────────────────────
// A letter highlights the next item starting with it (the same letter again, the one after);
// letters typed within a second spell a longer prefix, as in reka; one that spells nothing starts
// over from itself.
let search = "";
let searchTimer: ReturnType<typeof setTimeout> | undefined;
function typeahead (event: KeyboardEvent) {
    const m = menu.value;
    const list = m?.container;
    if (!m || !list || event.key.length !== 1 || event.key === " " || event.ctrlKey || event.metaKey || event.altKey) return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => (search = ""), 1000);
    search += event.key.toLowerCase();
    const rows = [...list.querySelectorAll<HTMLElement>("li[data-pc-section='item'][data-p-disabled='false']")];
    const text = (li: HTMLElement) => (li.querySelector("[role^='menuitem']")?.textContent ?? "").trim().toLowerCase();
    const current = rows.findIndex(li => li.id === m.focusedOptionIndex);
    const find = () => {
        const repeated = [...search].every(c => c === search[0]);
        const needle = repeated ? search[0]! : search;
        const from = repeated || current < 0 ? current + 1 : current;
        for (let i = 0; i < rows.length; i++) {
            const at = (from + i) % rows.length;
            if (text(rows[at]!).startsWith(needle)) return at;
        }
        return -1;
    };
    let at = find();
    // Nothing spells the letters so far: the last one starts a new search.
    if (at < 0 && search.length > 1) {
        search = event.key.toLowerCase();
        at = find();
    }
    if (at >= 0) m.changeFocusedOptionIndex(at);
    event.preventDefault();
}
onBeforeUnmount(() => clearTimeout(searchTimer));

function onListKeydown (event: KeyboardEvent) {
    // An Escape inside the menu closes the menu, not the drawer or dialog it was opened from.
    if (event.key === "Escape") event.stopPropagation();
    else typeahead(event);
}
// Leaving an item clears the highlight, as reka's pointer-leave did.
function onRowLeave () {
    const m = menu.value;
    if (m?.focused) m.focusedOptionIndex = -1;
}

// ── Position ────────────────────────────────────────────────────────────────────────────────
// OpenVue only puts it below, left-aligned, and closes it on scroll; `useFloating` (above) places
// it as reka did (side, align, flip, shift) and keeps it on its trigger while the page moves.

function onEnter (el: Element) {
    const m = menu.value;
    const panel = el as HTMLElement;
    const anchor = trigger();
    m?.unbindScrollListener();
    m?.unbindResizeListener();
    // What OpenVue's own placement left (and its min-width, the trigger's: reka had none).
    for (const p of ["minWidth", "marginTop", "insetInlineStart", "insetInlineEnd", "transformOrigin"] as const) panel.style[p] = "";
    panel.dataset.side = props.side;
    panel.dataset.align = props.align;
    if (anchor) floating.place(anchor, panel);
    if (viaKeyboard.value) m?.changeFocusedOptionIndex(0);
}

// ── Look ────────────────────────────────────────────────────────────────────────────────────
// reka's classes: the open and close motion is the same tw-animate-css keyframes, keyed on the
// `data-state` the transition hooks set and the `data-side` `useFloating` writes. The z-index is
// OpenVue's, from the kit's scale (main.ts).
const pt = computed(() => ({
    root: {
        "class": cn(
            "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 max-h-(--floating-available-height) min-w-[8rem] origin-(--floating-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg border p-1 shadow-md",
            props.modal && "pointer-events-auto",
            props.contentClass,
        ),
        "data-slot": "dropdown-menu-content",
        "data-state": "open",
    },
    list: ({ state }: { state: { focused: boolean; focusedOptionIndex: string | number } }) => ({
        "class": "outline-none",
        // The item, not its row, is the menuitem (a link keeps its href on it).
        "aria-activedescendant": state.focused && state.focusedOptionIndex !== -1 ? `${state.focusedOptionIndex}_mi` : undefined,
        "onKeydown": onListKeydown,
    }),
    item: { "role": "none", "aria-disabled": undefined, "onClick": onRowClick },
    itemContent: ({ context }: { context: { item: ModelItem } }) => ({
        onClickCapture: (event: MouseEvent) => onRowClickCapture(event, context.item),
        onMouseleave: onRowLeave,
    }),
    separator: { "class": "bg-border -mx-1 my-1 h-px", "aria-orientation": "horizontal", "data-slot": "dropdown-menu-separator" },
    transition: {
        onEnter,
        onLeave: (el: Element) => el.setAttribute("data-state", "closed"),
    },
}));
</script>

<template>
  <Slot
    :id="triggerId"
    ref="triggerSlot"
    :aria-controls="open ? `${contentId}_list` : undefined"
    :aria-expanded="open"
    aria-haspopup="menu"
    :data-disabled="disabled ? '' : undefined"
    data-slot="dropdown-menu-trigger"
    :data-state="open ? 'open' : 'closed'"
    @click="onTriggerClick"
    @keydown="onTriggerKeydown"
  >
    <slot :open="open" />
  </Slot>
  <OvMenu
    :id="contentId"
    ref="menu"
    v-bind="$attrs"
    :aria-labelledby="triggerId"
    :model="model"
    popup
    :pt="pt"
    unstyled
  >
    <template #item="{ item: ov }">
      <component
        :is="tag(asItem(ov))"
        v-bind="rowAttrs(asModel(ov), asItem(ov))"
      >
        <span
          v-if="asItem(ov).kind !== 'item'"
          class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
        >
          <span
            v-if="checked(asItem(ov))"
            :data-state="checked(asItem(ov)) === 'indeterminate' ? 'indeterminate' : 'checked'"
          >
            <Check
              v-if="asItem(ov).kind === 'checkbox'"
              class="size-4"
            />
            <Circle
              v-else
              class="size-2 fill-current"
            />
          </span>
        </span>
        <slot
          name="item"
          v-bind="slotProps(asModel(ov), asItem(ov))"
        >
          <component
            :is="asItem(ov).entry.icon"
            v-if="asItem(ov).entry.icon"
            aria-hidden="true"
          />{{ asItem(ov).entry.label }}<span
            v-if="asItem(ov).kind !== 'radio' && (asItem(ov).entry as DropdownMenuAction).shortcut"
            class="text-muted-foreground ml-auto text-xs tracking-widest"
            data-slot="dropdown-menu-shortcut"
          >{{ (asItem(ov).entry as DropdownMenuAction).shortcut }}</span>
        </slot>
      </component>
    </template>
    <template #submenulabel="{ item: ov }">
      <div
        v-bind="asLabel(ov).attrs"
        :class="cn('px-2 py-1.5 text-sm font-medium data-[inset]:pl-8', asLabel(ov).class)"
        :data-inset="asLabel(ov).inset ? '' : undefined"
        data-slot="dropdown-menu-label"
        :data-testid="asLabel(ov).testid"
      >
        <slot
          :item="asLabel(ov)"
          name="label"
        >
          {{ asLabel(ov).label }}
        </slot>
      </div>
    </template>
  </OvMenu>
</template>
