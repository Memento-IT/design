export { default as Stat } from "./Stat.vue";

/** Which way the figure moved. The arrow is drawn grey: a change is not good or bad by itself. */
export type StatTrend = "up" | "down";
/** A change that is a problem: `warning` waits on you (orange), `destructive` is broken (red). */
export type StatTone = "default" | "warning" | "destructive";
