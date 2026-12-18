import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { touchTarget } from "../../lib/utils";

export { default as Button } from "./Button.vue";

/*
 * T3 Code's button: the control radius, 32px by default (dense), a quiet press (scale 0.97), one
 * filled `default` for the primary action and quiet variants for the rest. On a coarse pointer the
 * hit area grows to 44px without changing the drawing (`touchTarget`).
 */
export const buttonVariants = cva(
    `${touchTarget} inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-transparent text-sm font-medium outline-none transition-[background-color,border-color,color,box-shadow,transform] duration-(--motion-fast) active:scale-[0.97] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
    {
        variants: {
            variant: {
                "default": "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
                "outline": "border-input bg-card text-foreground shadow-xs hover:bg-accent dark:bg-input/20 dark:hover:bg-input/40",
                "secondary": "bg-secondary text-secondary-foreground hover:bg-accent",
                "ghost": "text-foreground hover:bg-accent",
                "destructive": "bg-destructive text-on-destructive shadow-xs hover:bg-destructive/90",
                "destructive-outline": "border-destructive/32 bg-card text-destructive-foreground hover:bg-destructive/8 dark:bg-transparent",
                "link": "h-auto px-0 text-link underline-offset-4 hover:underline active:scale-100",
            },
            size: {
                "xs": "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
                "sm": "h-7 px-2.5 text-xs",
                "default": "h-8 px-3",
                "lg": "h-10 px-4 text-sm",
                "icon": "size-8",
                "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
                "icon-lg": "size-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
