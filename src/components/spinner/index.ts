import { cva } from "class-variance-authority";

export { default as Spinner } from "./Spinner.vue";

/** 16, 20 or 32px; grey, or blue when it is the product at work. */
export const spinnerVariants = cva("inline-flex shrink-0", {
    variants: {
        size: {
            sm: "size-4",
            default: "size-5",
            lg: "size-8",
        },
        tone: {
            muted: "text-muted-foreground",
            info: "text-info",
        },
    },
    defaultVariants: { size: "default", tone: "muted" },
});

export type SpinnerSize = "sm" | "default" | "lg";
export type SpinnerTone = "muted" | "info";
