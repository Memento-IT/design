import type { Component } from "vue";

export { default as SegmentedControl } from "./SegmentedControl.vue";
export { default as SegmentedLabel } from "./SegmentedLabel.vue";

/** One segment of a `SegmentedControl`: its value, its text, an icon before it, and whether it can be picked. */
export interface SegmentedOption<T extends string | number = string> {
    value: T
    label: string
    icon?: Component
    disabled?: boolean
}
