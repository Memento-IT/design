import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export { default as Alert } from "./Alert.vue";
export { default as AlertDescription } from "./AlertDescription.vue";
export { default as AlertTitle } from "./AlertTitle.vue";

/**
 * A titled message with an icon (`AlertTitle`, `AlertDescription`), for a section or a page; a
 * one-line note with a status mark is a `Callout`. Same box as the callout: the control radius,
 * neutral, the icon carries the colour.
 *
 * The box: OpenVue Message's root. Its content sits one element down, in Message's content wrapper,
 * so the grid and the icon's place and colour (`alertContentVariants`) go there: the icon must be
 * the grid's direct child for `[&>svg]` and `has-[>svg]` to find it.
 */
export const alertVariants = cva(
    "relative w-full rounded-lg border px-4 py-3 text-sm",
    {
        variants: {
            variant: {
                default: "bg-card text-card-foreground",
                // Neutral like the page: the icon carries the colour, not a tinted slab (see `ui/callout`).
                info: "bg-card text-card-foreground",
                warning: "bg-card text-card-foreground",
                destructive: "bg-card text-card-foreground",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);
export type AlertVariants = VariantProps<typeof alertVariants>;

/** The grid inside the box: the icon in the first column, title and description in the second. */
export const alertContentVariants = cva(
    "grid grid-cols-[0_1fr] items-start gap-y-0.5 has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
    {
        variants: {
            variant: {
                default: "",
                info: "[&>svg]:text-muted-foreground",
                warning: "[&>svg]:text-warning",
                destructive: "[&>svg]:text-destructive",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);
