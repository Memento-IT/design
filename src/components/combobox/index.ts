export { default as Combobox } from "./Combobox.vue";

/** One item a `Combobox` can pick: its value, its text, a quieter second line, what else the search matches. */
export interface ComboboxOption<T extends string | number = string> {
    value: T
    label: string
    /** A second, quieter line under the label (a server's company, a person's role). Searched too. */
    description?: string
    /** Matched by the search besides the label and the description; never shown. */
    keywords?: string
    disabled?: boolean
}

/** A headed group of items; a group the search leaves empty is left out. An empty `heading` draws none. */
export interface ComboboxGroup<O extends ComboboxOption<string | number> = ComboboxOption> {
    heading: string
    options: O[]
}
