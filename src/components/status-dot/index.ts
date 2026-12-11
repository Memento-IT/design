export { default as StatusDot } from "./StatusDot.vue";

/** A run's or an item's state, as the console shows it everywhere (icon + word, never colour alone). */
/** `waiting` is on a person (orange); `queued` waits in line for Atlas (grey). */
export type Status = "running" | "waiting" | "queued" | "done" | "failed" | "blocked" | "idle";
export const STATUSES: readonly Status[] = ["running", "waiting", "queued", "done", "failed", "blocked", "idle"];
