import { flushPromises, mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setViewport } from "../../../test/viewport";
import { FloatingAction, foldOnScroll, opensKeyboard, scrollRun } from ".";

const action = () => document.querySelector<HTMLButtonElement>("[data-slot=floating-action]");
const spacer = () => document.querySelector("[data-slot=floating-action-spacer]");

let unmount: (() => void) | null = null;
function open (props: Record<string, unknown> = {}) {
    const onClick = vi.fn();
    const wrapper = mount(FloatingAction, { props: { label: "New project", ...props }, attrs: { onClick }, attachTo: document.body });
    unmount = () => wrapper.unmount();
    return { wrapper, onClick };
}
afterEach(() => {
    unmount?.();
    unmount = null;
    document.body.innerHTML = "";
});

describe("foldOnScroll", () => {
    it("is open near the top, folds after a run down, opens after a run up, and ignores a short one", () => {
        expect(foldOnScroll(4, 200, true)).toBe(false);
        expect(foldOnScroll(130, 100, false)).toBe(true);
        expect(foldOnScroll(100, 130, true)).toBe(false);
        // Shorter than FOLD_TRAVEL either way: it stays as it was.
        expect(foldOnScroll(110, 100, false)).toBe(false);
        expect(foldOnScroll(90, 100, true)).toBe(true);
    });
});

describe("scrollRun", () => {
    it("keeps its start while the scroll goes one way, and starts again where it turns", () => {
        let run = scrollRun(undefined, 100);
        expect(run).toEqual({ top: 100, start: 100 });
        run = scrollRun(run, 110);
        run = scrollRun(run, 130);
        expect(run).toEqual({ top: 130, start: 100 });
        run = scrollRun(run, 120);
        expect(run).toEqual({ top: 120, start: 130 });
    });

    it("reads iOS's rubber band at either end as no movement", () => {
        let run = scrollRun(undefined, 480, 500);
        run = scrollRun(run, 500, 500);
        run = scrollRun(run, 560, 500); // past the end, bouncing
        expect(run).toEqual({ top: 500, start: 480 });
        run = scrollRun(run, 500, 500); // back: no turn, so no opening
        expect(run).toEqual({ top: 500, start: 480 });
        expect(scrollRun(undefined, -40).top).toBe(0);
    });

    it("folds only after a run, through many small events", () => {
        let run = scrollRun(undefined, 100);
        let folded = false;
        for (const top of [104, 108, 112, 116, 120]) {
            run = scrollRun(run, top);
            folded = foldOnScroll(run.top, run.start, folded);
        }
        expect(folded).toBe(false);
        for (const top of [124, 128]) {
            run = scrollRun(run, top);
            folded = foldOnScroll(run.top, run.start, folded);
        }
        expect(folded).toBe(true);
        // A momentum scroll's small last steps back do not open it.
        run = scrollRun(run, 126);
        folded = foldOnScroll(run.top, run.start, folded);
        expect(folded).toBe(true);
    });
});

describe("opensKeyboard", () => {
    it("is a text field, a text area or an editable region, not a checkbox or a button", () => {
        const make = (html: string) => {
            const host = document.createElement("div");
            host.innerHTML = html;
            return host.firstElementChild;
        };
        expect(opensKeyboard(make("<input type='text'>"))).toBe(true);
        expect(opensKeyboard(make("<input type='search'>"))).toBe(true);
        expect(opensKeyboard(make("<textarea></textarea>"))).toBe(true);
        expect(opensKeyboard(make("<input type='checkbox'>"))).toBe(false);
        expect(opensKeyboard(make("<button></button>"))).toBe(false);
        expect(opensKeyboard(null)).toBe(false);
    });
});

describe("FloatingAction", () => {
    it("is drawn on a phone, named by its word, with its height kept at the end of the content", async () => {
        setViewport("phone");
        const { onClick } = open();
        await nextTick();
        expect(action()?.textContent?.trim()).toBe("New project");
        expect(spacer()).not.toBeNull();
        action()?.click();
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("draws nothing from its breakpoint up: the page header holds the action there", async () => {
        setViewport("desktop");
        open();
        await nextTick();
        expect(action()).toBeNull();
        expect(spacer()).toBeNull();
    });

    it("follows a wider shell's breakpoint, and draws at every width with breakpoint false", async () => {
        setViewport("desktop");
        open({ breakpoint: 1440 });
        await nextTick();
        expect(action()).not.toBeNull();
        unmount?.();
        open({ breakpoint: false });
        await nextTick();
        expect(action()).not.toBeNull();
    });

    it("folds to its icon while the page scrolls down and opens again going up, the window or a box of its own", async () => {
        setViewport("phone");
        open();
        await nextTick();
        const box = document.createElement("div");
        document.body.append(box);
        const scrollTo = (top: number) => {
            Object.defineProperty(box, "scrollTop", { value: top, configurable: true });
            box.dispatchEvent(new Event("scroll"));
        };
        scrollTo(200);
        await nextTick();
        expect(action()?.dataset.folded).toBe("true");
        scrollTo(120);
        await nextTick();
        expect(action()?.dataset.folded).toBeUndefined();
        // Folded or not, the word stays in the button: its name.
        expect(action()?.textContent?.trim()).toBe("New project");
    });

    it("hides while a text field has the focus, and comes back when it leaves", async () => {
        setViewport("phone");
        open();
        await nextTick();
        const field = document.createElement("input");
        document.body.append(field);
        field.focus();
        await flushPromises();
        expect(action()).toBeNull();
        field.blur();
        await flushPromises();
        expect(action()).not.toBeNull();
    });
});
