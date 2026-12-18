import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export { default as Badge } from "./Badge.vue";

export const badgeVariants = cva(
    "inline-flex items-center justify-center rounded-md border px-1.5 py-px text-2xs tabular-nums font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
    {
        variants: {
            variant: {
                default: "border-transparent bg-primary text-primary-foreground",
                // The tones are words in their colour, not chips (the console's colour rule, style.css):
                // fine or done is grey, Atlas at work blue, waiting on you orange, broken red.
                secondary: "border-transparent px-0 text-muted-foreground",
                outline: "border-border text-foreground",
                // Kept for the call sites that name it: done and fine are grey, so it is `secondary`.
                success: "border-transparent px-0 text-muted-foreground",
                warning: "border-transparent px-0 text-warning-foreground",
                info: "border-transparent px-0 text-info-foreground",
                destructive: "border-transparent px-0 text-destructive-foreground",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);
export type BadgeVariants = VariantProps<typeof badgeVariants>;

/**
 * The soft look (`soft`): a tinted pill with a dot, for an app that tints its statuses (TIM keeps
 * them so a list is scanned by colour). Green is done there; the kit's own pages use the word in
 * colour instead. The word is AA on its ground in both themes (`--*-soft`).
 */
export const badgeSoftVariants = cva(
    "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums [&>svg]:size-3",
    {
        variants: {
            variant: {
                default: "bg-muted text-muted-foreground",
                secondary: "bg-muted text-muted-foreground",
                outline: "bg-muted text-muted-foreground",
                success: "bg-success-soft text-success-foreground",
                warning: "bg-warning-soft text-warning-foreground",
                info: "bg-info-soft text-info-foreground",
                destructive: "bg-destructive-soft text-destructive-foreground",
            },
        },
        defaultVariants: {
            variant: "secondary",
        },
    },
);
