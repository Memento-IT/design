import { flushPromises, mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setViewport } from "../../../test/viewport";
import { FloatingAction, foldOnScroll, opensKeyboard } from ".";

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
    it("is open near the top, folds going down, opens going up, and ignores a jitter", () => {
        expect(foldOnScroll(4, 200, true)).toBe(false);
        expect(foldOnScroll(120, 100, false)).toBe(true);
        expect(foldOnScroll(100, 120, true)).toBe(false);
        expect(foldOnScroll(102, 100, true)).toBe(true);
        expect(foldOnScroll(102, 100, false)).toBe(false);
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
