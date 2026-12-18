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
