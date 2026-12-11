/**
 * The window size component tests run at, behind the `matchMedia` stub in `setup.ts`: `phone` is
 * the 390 px the e2e suite uses, `desktop` a laptop. Switching re-evaluates every live query, so
 * `useMediaQuery` (vueuse) follows as it would in a browser.
 */
export type Viewport = "phone" | "desktop";
export const WIDTHS: Record<Viewport, number> = { phone: 390, desktop: 1280 };

type Listener = (e: MediaQueryListEvent) => void;
interface Live {
    query: string
    matches: boolean
    listeners: Set<Listener>
}
const live = new Set<Live>();
let width = WIDTHS.desktop;

/** `(min-width: 768px) and (max-width: 1023.98px)`, `(prefers-color-scheme: dark)`, … at `w`. */
export function evaluate (query: string, w: number): boolean {
    return query.split(",").some(part =>
        part.split(/\s+and\s+/).every(cond => {
            const m = /\(\s*(min|max)-width\s*:\s*([\d.]+)(px|rem|em)\s*\)/.exec(cond);
            if (m) {
                const px = Number(m[2]) * (m[3] === "px" ? 1 : 16);
                return m[1] === "min" ? w >= px : w <= px;
            }
            if (/prefers-color-scheme\s*:\s*dark/.test(cond)) return false;
            if (/prefers-reduced-motion\s*:\s*reduce/.test(cond)) return false;
            if (/prefers-reduced-data\s*:\s*reduce/.test(cond)) return false;
            if (/hover\s*:\s*hover|pointer\s*:\s*fine/.test(cond)) return w >= WIDTHS.desktop;
            if (/hover\s*:\s*none|pointer\s*:\s*coarse/.test(cond)) return w < WIDTHS.desktop;
            return true;
        }),
    );
}

export function matchMedia (query: string): MediaQueryList {
    const entry: Live = { query, matches: evaluate(query, width), listeners: new Set() };
    live.add(entry);
    const add = (_: string, fn: Listener | null) => fn && entry.listeners.add(fn);
    const remove = (_: string, fn: Listener | null) => fn && entry.listeners.delete(fn);
    return {
        media: query,
        get matches () {
            return entry.matches;
        },
        onchange: null,
        addEventListener: add as MediaQueryList["addEventListener"],
        removeEventListener: remove as MediaQueryList["removeEventListener"],
        addListener: (fn: Listener | null) => add("change", fn),
        removeListener: (fn: Listener | null) => remove("change", fn),
        dispatchEvent: () => true,
    } as MediaQueryList;
}

/** Resize the window: every query whose answer changes tells its listeners. */
export function setViewport (v: Viewport): void {
    width = WIDTHS[v];
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    for (const e of live) {
        const next = evaluate(e.query, width);
        if (next === e.matches) continue;
        e.matches = next;
        for (const fn of e.listeners) fn({ matches: next, media: e.query } as MediaQueryListEvent);
    }
}

export function resetViewport (): void {
    live.clear();
    setViewport("desktop");
}
