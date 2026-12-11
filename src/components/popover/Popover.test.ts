import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Sheet, SheetContent, SheetTitle } from "../sheet";

describe("Popover", () => {
    it("opens from its trigger; Escape and a click outside close it, not the sheet it was opened from", async () => {
        const sheet = ref(true);
        mount(
            defineComponent(() => () =>
                h(Sheet, { "open": sheet.value, "onUpdate:open": (v: boolean) => (sheet.value = v) }, () =>
                    h(SheetContent, null, () => [
                        h(SheetTitle, null, () => "Run"),
                        h(Popover, null, () => [
                            h(PopoverTrigger, { asChild: true }, () => h("button", { type: "button", id: "trigger" }, "Details")),
                            h(PopoverContent, null, () => h("p", "Popovers hold details.")),
                        ]),
                    ]),
                ),
            ),
            { attachTo: document.body },
        );
        await nextTick();
        const trigger = document.getElementById("trigger")!;
        const panel = () => document.querySelector('[data-slot="popover-content"]');

        trigger.click();
        await nextTick();
        await nextTick();
        expect(panel()?.textContent).toBe("Popovers hold details.");
        expect(panel()?.getAttribute("role")).toBe("dialog");
        expect(trigger.getAttribute("aria-expanded")).toBe("true");
        expect(trigger.getAttribute("aria-controls")).toBe(panel()?.id);

        trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await nextTick();
        await nextTick();
        expect(panel()).toBeNull();
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
        expect(sheet.value).toBe(true);

        trigger.click();
        await nextTick();
        await nextTick();
        expect(panel()).not.toBeNull();
        (document.querySelector('[data-slot="sheet-title"]') as HTMLElement).click();
        await nextTick();
        await nextTick();
        expect(panel()).toBeNull();
        expect(sheet.value).toBe(true);
    });

    it("is not modal: no focus trap, Tab past its end goes on after the trigger and closes it, focus elsewhere closes it", async () => {
        mount(
            defineComponent(() => () => [
                h("button", { type: "button", id: "before" }, "Before"),
                h(Popover, null, () => [
                    h(PopoverTrigger, { asChild: true }, () => h("button", { type: "button", id: "trigger" }, "Details")),
                    h(PopoverContent, null, () => [h("button", { type: "button", id: "first" }, "Copy"), h("button", { type: "button", id: "last" }, "Open")]),
                ]),
                h("button", { type: "button", id: "after" }, "After"),
            ]),
            { attachTo: document.body },
        );
        const el = (id: string) => document.getElementById(id)!;
        const panel = () => document.querySelector<HTMLElement>('[data-slot="popover-content"]');
        const tab = (shiftKey = false) =>
            document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey, bubbles: true, cancelable: true }));
        const open = async () => {
            el("trigger").click();
            await nextTick();
            await nextTick();
            expect(panel()).not.toBeNull();
        };

        await open();
        expect(panel()!.getAttribute("aria-modal")).toBeNull();
        // OpenVue's trap would wrap Tab round from either end through these.
        expect(panel()!.querySelector("[data-p-hidden-focusable]")).toBeNull();

        // Within the panel Tab is the browser's; past its end, on after the trigger, and the panel closes.
        el("last").focus();
        tab();
        await nextTick();
        await nextTick();
        expect(document.activeElement).toBe(el("after"));
        expect(panel()).toBeNull();
        expect(el("trigger").getAttribute("aria-expanded")).toBe("false");

        // Back before its start: the trigger, the panel still open; then on to the page: closed.
        await open();
        tab(true);
        await nextTick();
        expect(document.activeElement).toBe(el("trigger"));
        expect(panel()).not.toBeNull();
        el("before").focus();
        await nextTick();
        await nextTick();
        expect(panel()).toBeNull();
        expect(document.activeElement).toBe(el("before"));
    });
});
