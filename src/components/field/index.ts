export { default as Field } from "./Field.vue";

/** What a `Field`'s default slot hands its control, to bind onto it. */
export interface FieldControlProps {
    /** The control's id (the `Field`'s `id`), for its `id`. */
    id: string
    /** The id of the label, for `aria-labelledby` on a control a `<label for>` cannot name (a radio group). */
    labelId: string
    /** The hint's and the error's ids, for `aria-describedby`; `undefined` when there is neither. */
    describedBy: string | undefined
    /** Whether there is an error, for the control's `invalid`. */
    invalid: boolean
    /** Whether the field is required, for the control's `required`. */
    required: boolean
}
