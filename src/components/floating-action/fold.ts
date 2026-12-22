/**
 * Whether a `FloatingAction` is folded to its icon after a scroll, from where the scroll is now
 * (`top`), where the current run in one direction started (`start`, see `scrollRun`) and whether
 * it was folded. Near the top it is always open; a run of more than `FOLD_TRAVEL` pixels down folds
 * it, as far up opens it; anything shorter changes nothing. Measured over the run, not per event:
 * a momentum scroll's last small events, or a reader's thumb resting on the screen, would otherwise
 * flip it back and forth.
 */
export const FOLD_TOP = 8;
export const FOLD_TRAVEL = 24;

export function foldOnScroll (top: number, start: number, folded: boolean): boolean {
    if (top <= FOLD_TOP) return false;
    const moved = top - start;
    if (moved > FOLD_TRAVEL) return true;
    if (moved < -FOLD_TRAVEL) return false;
    return folded;
}

/** One scrolling box's run: where it is (`top`), and where its current direction began (`start`). */
export interface ScrollRun { top: number; start: number }

/**
 * The run after a scroll to `top`. `top` is clamped to the box's range (`0`..`max`), so the
 * rubber band at either end (iOS scrolls past it and back) is no movement at all; a turn starts a
 * new run where the scroll turned.
 */
export function scrollRun (run: ScrollRun | undefined, top: number, max = Number.POSITIVE_INFINITY): ScrollRun {
    const at = Math.min(Math.max(top, 0), Math.max(max, 0));
    if (!run) return { top: at, start: at };
    const was = Math.sign(run.top - run.start);
    const now = Math.sign(at - run.top);
    const turned = now !== 0 && was !== 0 && now !== was;
    return { top: at, start: turned ? run.top : run.start };
}

/** A focused element the on-screen keyboard opens for: a text field, a text area, an editable region. */
const NO_KEYBOARD = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image", "hidden"]);
export function opensKeyboard (el: EventTarget | null): boolean {
    if (!(el instanceof HTMLElement)) return false;
    if (el.isContentEditable || el.tagName === "TEXTAREA") return true;
    return el.tagName === "INPUT" && !NO_KEYBOARD.has((el as HTMLInputElement).type);
}
