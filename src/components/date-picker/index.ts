export { default as DatePicker } from "./DatePicker.vue";

/** What a `DatePicker` holds: a date, the two ends of a period (`[start, end]`, the end `null` while it is picked), or nothing. */
export type DatePickerValue = Date | Date[] | (Date | null)[] | null;
