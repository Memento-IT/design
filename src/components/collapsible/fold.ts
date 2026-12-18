/*
 * The fold: what opens in place grows from nothing to its height and back, in `--motion-base`. The
 * box is a one-row grid whose row goes from `0fr` to `1fr` (the height of what is inside, with no
 * height to measure), its one child clipped (`min-h-0 overflow-hidden`). Vue's <Transition> adds the
 * `0fr` while it enters and leaves (important, so it beats the box's own `1fr`). Under reduced
 * motion the global rule in theme.css makes it instant. CollapsibleContent, AccordionContent and
 * ListSection share it.
 */

/** The box that folds. */
export const foldBox = "grid grid-rows-[1fr] transition-[grid-template-rows] duration-(--motion-base) ease-out";

/** Its one child, clipped while the row is smaller than it. */
export const foldInner = "min-h-0 overflow-hidden";

/** The <Transition>'s classes: the row is `0fr` before it enters and when it has left. */
export const foldTransition = {
    enterFromClass: "grid-rows-[0fr]!",
    enterActiveClass: "",
    enterToClass: "",
    leaveFromClass: "",
    leaveActiveClass: "",
    leaveToClass: "grid-rows-[0fr]!",
} as const;
