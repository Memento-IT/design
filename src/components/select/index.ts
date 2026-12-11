export { default as Select } from "./Select.vue";

/** One choice of a `Select`: its value, the text shown for it, and whether it can be picked. */
export interface SelectOption<T extends string | number = string> {
    value: T
    label: string
    disabled?: boolean
}
