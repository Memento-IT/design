/**
 * Whether a `FloatingAction` is folded to its icon after a scroll, from where the scroll is now
 * (`top`), where it was (`previous`) and whether it was folded. Near the top it is always open; a
 * move down of more than a few pixels folds it, a move up opens it; a jitter changes nothing.
 */
export const FOLD_TOP = 8;
export const FOLD_STEP = 4;

export function foldOnScroll (top: number, previous: number, folded: boolean): boolean {
    if (top <= FOLD_TOP) return false;
    const moved = top - previous;
    if (moved > FOLD_STEP) return true;
    if (moved < -FOLD_STEP) return false;
    return folded;
}

/** A focused element the on-screen keyboard opens for: a text field, a text area, an editable region. */
const NO_KEYBOARD = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image", "hidden"]);
export function opensKeyboard (el: EventTarget | null): boolean {
    if (!(el instanceof HTMLElement)) return false;
    if (el.isContentEditable || el.tagName === "TEXTAREA") return true;
    return el.tagName === "INPUT" && !NO_KEYBOARD.has((el as HTMLInputElement).type);
}
