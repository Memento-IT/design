export { default as RadioGroup } from "./RadioGroup.vue";

/** One choice of a `RadioGroup`: its value, its text, a line under it, and whether it can be picked. */
export interface RadioOption<T extends string | number = string> {
    value: T
    label: string
    /** A muted line under the label, saying what the choice means. */
    description?: string
    disabled?: boolean
}
