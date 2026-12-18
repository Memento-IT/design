/**
 * The on-screen keyboard's height as `--kb` on the root, from `visualViewport`: the part of the
 * layout viewport the keyboard covers. Composers and sheets pad by it (`pb-keyboard` in theme.css),
 * and a field that has the focus is brought back into view above it. An app calls
 * `installKeyboardInset()` once, in main.ts; without it `--kb` stays 0.
 */
export interface ViewportLike {
    height: number
    offsetTop: number
}

/** Pixels of the layout viewport under the keyboard; under 1px is none (a rounding, a toolbar). */
export function keyboardInset (innerHeight: number, vv: ViewportLike): number {
    const covered = Math.round(innerHeight - vv.height - vv.offsetTop);
    return covered > 0 ? covered : 0;
}

/** Keeps `--kb` up to date; returns the stop. */
export function installKeyboardInset (win: Window = window): () => void {
    const vv = win.visualViewport;
    if (!vv) return () => {};
    const root = win.document.documentElement;
    let last = 0;
    const update = () => {
        const kb = keyboardInset(win.innerHeight, vv);
        if (kb === last) return;
        last = kb;
        root.style.setProperty("--kb", `${kb}px`);
        const el = win.document.activeElement;
        if (kb > 0 && el instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(el.tagName)) el.scrollIntoView({ block: "nearest" });
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    update();
    return () => {
        vv.removeEventListener("resize", update);
        vv.removeEventListener("scroll", update);
    };
}
