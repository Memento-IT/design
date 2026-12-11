/**
 * A modal menu blocks the page while it is open, as reka's `disableOutsidePointerEvents` did: the
 * body takes no pointer events (no hover, no click behind the menu; a click outside lands on the
 * document and closes it), the menu itself sets `pointer-events: auto`. Open dialogs and sheets
 * below the menu are blocked too: OpenVue's modal mask and panel set an inline `pointer-events:
 * auto` that would otherwise beat the body's. Counted, so menus opened from one another restore the
 * page only when the last one closes.
 */
let holders = 0;
let restore: (() => void) | undefined;

/** Blocks the page; the returned function unblocks it (once, however often it is called). */
export function blockOutsidePointer (): () => void {
    if (holders++ === 0) {
        const layers = [document.body, ...document.querySelectorAll<HTMLElement>('[aria-modal="true"]')].flatMap(el =>
            el === document.body ? [el] : [el, el.parentElement].filter((e): e is HTMLElement => e !== null && e !== document.body),
        );
        const before = layers.map(el => el.style.pointerEvents);
        for (const el of layers) el.style.pointerEvents = "none";
        restore = () => layers.forEach((el, i) => (el.style.pointerEvents = before[i] ?? ""));
    }
    let released = false;
    return () => {
        if (released) return;
        released = true;
        if (--holders === 0) {
            restore?.();
            restore = undefined;
        }
    };
}
