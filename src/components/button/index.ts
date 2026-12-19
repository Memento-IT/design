import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { touchTarget } from "../../lib/utils";

export { default as Button } from "./Button.vue";

/*
 * T3 Code's button: the control radius, 36px by default (`sm` 32px, at the same text size), a quiet
 * press (scale 0.97), one filled `default` for the primary action and quiet variants for the rest.
 * Under a mouse the fields are drawn at the same heights, so a button beside one lines up; at 32/28px
 * the scale read as cramped on a desktop page. On a coarse pointer it is
 * drawn 44px tall, as the fields are, so a button beside a field (a search and its «Filtres») is
 * the field's height; `xs` alone keeps its drawing there and grows only its hit area
 * (`touchTarget`), and so does a `link`, which reads as text.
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
                "sm": "h-8 px-3 pointer-coarse:h-11",
                "default": "h-9 px-4 pointer-coarse:h-11",
                "lg": "h-10 px-4 text-sm pointer-coarse:h-11",
                "icon": "size-9 pointer-coarse:size-11",
                "icon-sm": "size-8 pointer-coarse:size-11",
                "icon-lg": "size-10 pointer-coarse:size-11",
            },
        },
        // After the size, so it wins: a link is as tall as its text, at every size and pointer.
        compoundVariants: [
            { variant: "link", class: "h-auto px-0 pointer-coarse:h-auto pointer-coarse:px-0" },
        ],
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
