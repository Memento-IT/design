import type { Component, HTMLAttributes } from "vue";
import type { RouteLocationRaw } from "vue-router";

export { default as DropdownMenu } from "./DropdownMenu.vue";

/**
 * A menu is a list of entries, OpenVue's style (`:items`, as Breadcrumb's crumbs):
 *
 * ```vue
 * <DropdownMenu :items="[
 *   { label: 'Open', shortcut: '↵', select: open },
 *   { label: 'On GitHub', href: url, target: '_blank' },
 *   { separator: true },
 *   { label: 'Theme', items: [{ type: 'radio', value: mode, options, onUpdate: v => (mode = v) }] },
 *   { label: 'Cancel run', variant: 'destructive', select: cancel },
 * ]" align="end" content-class="w-56">
 *   <Button aria-label="More">⋯</Button>   <!-- the trigger: the one child, as `as-child` -->
 * </DropdownMenu>
 * ```
 *
 * A row's content is its icon, label and shortcut; the `#item` slot (`{ item, checked, highlighted }`)
 * and the `#label` slot (`{ item }`) draw richer ones, telling rows apart by `key`.
 */
export type DropdownMenuEntry =
  | DropdownMenuAction
  | DropdownMenuCheckbox
  | DropdownMenuRadioGroup<string>
  | DropdownMenuRadioGroup<number>
  | DropdownMenuLabel
  | DropdownMenuGroup
  | DropdownMenuSeparator;

/** What every row may carry onto its element. */
interface DropdownMenuRowBase {
    /** Names the row for the `#item` / `#label` slots. */
    key?: string
    /** Classes for the row's element (a touch height, hidden below a breakpoint). */
    class?: HTMLAttributes["class"]
    /** Its `data-testid`. */
    testid?: string
    /** Other `data-*` attributes, as tests find rows: `{ "data-action": "park" }`. */
    attrs?: Record<`data-${string}`, string | undefined>
}

/** An action, or a link (`to` / `href`, the row is then the `<a>`). */
export interface DropdownMenuAction extends DropdownMenuRowBase {
    type?: "item"
    label: string
    icon?: Component
    /** Shown at the row's end (`⌘C`); the key itself is the page's to bind. */
    shortcut?: string
    disabled?: boolean
    variant?: "default" | "destructive"
    /** Indented to line up under checkbox and radio rows. */
    inset?: boolean
    /** A route: the row is a `RouterLink`. */
    to?: RouteLocationRaw
    /** A plain link: the row is an `<a>`. */
    href?: string
    target?: string
    rel?: string
    /** Picked, by pointer, Enter or Space. The menu then closes, unless `keepOpen`. */
    select?(event: MouseEvent): void
    /** Stays open once picked (not for links: it stops their click). */
    keepOpen?: boolean
}

/** A toggle, drawn with a check. */
export interface DropdownMenuCheckbox extends DropdownMenuRowBase {
    type: "checkbox"
    label: string
    icon?: Component
    shortcut?: string
    disabled?: boolean
    checked: boolean | "indeterminate"
    /** The new state (indeterminate turns on). */
    onUpdate(checked: boolean): void
    keepOpen?: boolean
}

/** One choice of several, each option its own row; `value` is the picked option's. */
export interface DropdownMenuRadioGroup<V extends string | number = string> {
    type: "radio"
    value: V
    options: DropdownMenuRadioOption<V>[]
    onUpdate(value: V): void
    keepOpen?: boolean
}

export interface DropdownMenuRadioOption<V extends string | number = string> extends DropdownMenuRowBase {
    value: V
    label: string
    icon?: Component
    disabled?: boolean
}

/** A heading row: not an item, the arrow keys skip it. */
export interface DropdownMenuLabel extends DropdownMenuRowBase {
    type: "label"
    label: string
    inset?: boolean
}

/** Rows under an optional label (`class`, `testid`, `attrs` are the label's). */
export interface DropdownMenuGroup extends DropdownMenuRowBase {
    type?: "group"
    label?: string
    items: DropdownMenuEntry[]
}

export interface DropdownMenuSeparator {
    separator: true
}

/** What the `#item` slot gets: the row's entry (a radio row's option), its state, its highlight. */
export interface DropdownMenuItemSlotProps {
    item: DropdownMenuAction | DropdownMenuCheckbox | DropdownMenuRadioOption<string | number>
    checked: boolean | "indeterminate" | undefined
    highlighted: boolean
}
