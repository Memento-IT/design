import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Button } from ".";

describe("Button loading", () => {
    it("keeps the focus and the label, says it is busy and swallows presses until it is done", async () => {
        const onClick = vi.fn();
        const w = mount(Button, { props: { loading: false }, attrs: { onClick }, slots: { default: "Save" }, attachTo: document.body });
        const button = w.element as HTMLButtonElement;
        button.focus();
        await w.setProps({ loading: true });
        await nextTick();
        // Not native `disabled`, which drops the focus to <body>.
        expect(button.disabled).toBe(false);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        expect(button.getAttribute("aria-busy")).toBe("true");
        // The label stays (hidden under the spinner), so the button keeps its name and its width.
        expect(button.textContent?.trim()).toBe("Save");
        expect(button.querySelector("[data-testid=button-spinner]")).not.toBeNull();

        const press = new MouseEvent("click", { bubbles: true, cancelable: true });
        button.dispatchEvent(press);
        expect(onClick).not.toHaveBeenCalled();
        expect(press.defaultPrevented).toBe(true);

        await w.setProps({ loading: false });
        button.click();
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(button.hasAttribute("aria-disabled")).toBe(false);
    });

    it("keeps its label as its accessible name while busy", async () => {
        // The name from content, as a screen reader computes it: text outside what is hidden from it
        // (`aria-hidden`, `hidden`, and `visibility: hidden`, here Tailwind's `invisible`).
        const nameOf = (node: Node): string => {
            if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
            const element = node as Element;
            if (element.getAttribute("aria-hidden") === "true" || element.hasAttribute("hidden") || element.classList.contains("invisible")) return "";
            return [...element.childNodes].map(nameOf).join("");
        };
        const w = mount(Button, { props: { loading: true }, slots: { default: "Save changes" } });
        expect(nameOf(w.element).trim()).toBe("Save changes");
        expect(w.get("[data-testid=button-spinner]").attributes("aria-hidden")).toBe("true");
        // Hidden from sight by its colour and opacity, which keep it in the accessibility tree.
        expect(w.get("[data-slot=button-label]").classes()).toEqual(expect.arrayContaining(["text-transparent"]));
    });

    it("runs the app's @click when the clock does not move between mount and press (a frozen Date)", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-01T12:00:00Z"));
        try {
            const onClick = vi.fn();
            const w = mount(Button, { attrs: { onClick }, slots: { default: "Merge" }, attachTo: document.body });
            (w.element as HTMLButtonElement).click();
            expect(onClick).toHaveBeenCalledTimes(1);
            w.unmount();
        } finally {
            vi.useRealTimers();
        }
    });

    it("does not submit its form while loading", async () => {
        const onSubmit = vi.fn((event: Event) => event.preventDefault());
        const form = document.createElement("form");
        form.addEventListener("submit", onSubmit);
        document.body.append(form);
        const w = mount(Button, { props: { loading: true }, attrs: { type: "submit" }, slots: { default: "Send" }, attachTo: form });
        (w.element as HTMLButtonElement).click();
        expect(onSubmit).not.toHaveBeenCalled();
        await w.setProps({ loading: false });
        (w.element as HTMLButtonElement).click();
        expect(onSubmit).toHaveBeenCalledTimes(1);
    });
});

describe("Button size on a touch screen", () => {
    const classes = (props: Record<string, unknown>) => (mount(Button, { props, slots: { default: "Filtres" } }).element as HTMLElement).className.split(/\s+/);

    it("is drawn 44px tall under a finger, as a field is, whatever its size but xs", () => {
        for (const size of ["sm", "default", "lg"]) expect(classes({ size })).toContain("pointer-coarse:h-11");
        for (const size of ["icon", "icon-sm", "icon-lg"]) expect(classes({ size })).toContain("pointer-coarse:size-11");
        // xs sits in a line or a chip: only its hit area grows (touchTarget's ::after).
        expect(classes({ size: "xs" }).some(c => c.startsWith("pointer-coarse:h-") || c.startsWith("pointer-coarse:size-"))).toBe(false);
        expect(classes({ size: "xs" })).toContain("pointer-coarse:after:min-h-11");
    });

    it("keeps a link as tall as its text, the size's height and padding notwithstanding", () => {
        const link = classes({ variant: "link", size: "default" });
        expect(link).toEqual(expect.arrayContaining(["h-auto", "px-0", "pointer-coarse:h-auto", "pointer-coarse:px-0"]));
        expect(link).not.toContain("h-8");
        expect(link).not.toContain("pointer-coarse:h-11");
    });
});
