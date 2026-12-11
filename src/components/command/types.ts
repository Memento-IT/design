import type { Component } from "vue";

/** One row of a `Command` list: what it shows, what the filter matches, what Enter or a click runs. */
export interface CommandOption {
    /** Unique in the list: the row's key. */
    value: string
    /** The row's text, and the start of its accessible name. */
    label: string
    /**
   * The row's accessible name when it shows more than the label (a search result's title, detail
   * and kind); by default the label and the shortcut. The group's heading is added after it.
   */
    ariaLabel?: string
    /** Matched besides the label by the `filter` prop; never shown. */
    keywords?: string
    icon?: Component
    /** At the row's end: a text (a kind, "G W") or keys, each in a `Kbd`. */
    shortcut?: string | readonly string[]
    disabled?: boolean
    select: () => void
}

/** A headed group of rows; a group with no rows is left out. */
export interface CommandGroup<T extends CommandOption = CommandOption> {
    heading: string
    options: T[]
}
