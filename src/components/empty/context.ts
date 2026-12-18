import type { ComputedRef, InjectionKey } from "vue";

/** The empty state's size, for its title (a class merged with the caller's, not a selector over it). */
export const EMPTY_SIZE: InjectionKey<ComputedRef<"default" | "sm">> = Symbol("empty-size");
