export { default as ErrorSummary } from "./ErrorSummary.vue";
export { focusField } from "./focus";

/** One error in an `ErrorSummary`: which field, by its id, and what is wrong with it. */
export interface ErrorSummaryItem {
    /**
     * The id the link goes to: the field's (a `Field`'s `id`, which is its control's), or a
     * section's heading for an error that belongs to no one field.
     */
    id: string
    /** The field's name, as its label says it. */
    label: string
    /** What is wrong, and what to type instead. */
    message: string
    /** The list's key, when two errors point at one id (a section's). By default the id and the index. */
    key?: string
}
