import { config, flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogScrollContent, DialogTitle } from ".";
import { Sheet, SheetContent, SheetTitle } from "../sheet";

function open (content: Record<string, unknown> = {}, Content: typeof DialogContent = DialogContent) {
    const isOpen = ref(true);
    const wrapper = mount(
        defineComponent(() => () => [
            h("button", { type: "button", id: "opener" }, "Open"),
            h(Dialog, { "open": isOpen.value, "onUpdate:open": (v: boolean) => (isOpen.value = v) }, () =>
                h(Content, content, () => h(DialogTitle, null, () => "Restore backup"))),
        ]),
        { attachTo: document.body },
    );
    return Object.assign(isOpen, { unmount: () => wrapper.unmount() });
}
const panel = () => document.querySelector<HTMLElement>("[role=dialog]")!;
const closeButton = () => [...document.querySelectorAll<HTMLElement>("[role=dialog] button")].find(b => b.querySelector(".sr-only"));
const escape = () => panel().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));

/** Mount with the app's OpenVue locale in French (OpenVue merges it into its defaults). */
function inFrench<T> (run: () => T): T {
    const plugins = config.global.plugins;
    config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { aria: { close: "Fermer" } } }] : p));
    try {
        return run();
    } finally {
        config.global.plugins = plugins;
    }
}

describe("DialogContent", () => {
    it("names its ✕ from the app's OpenVue locale, or the closeLabel prop", async () => {
        let dialog = open();
        await flushPromises();
        expect(closeButton()?.textContent).toBe("Close");
        dialog.unmount();
        dialog = inFrench(() => open());
        await flushPromises();
        expect(closeButton()?.textContent).toBe("Fermer");
        dialog.unmount();
        open({ closeLabel: "Fermer la fenêtre" });
        await flushPromises();
        expect(closeButton()?.textContent).toBe("Fermer la fenêtre");
    });

    it("is closed only by the app when not dismissable: no ✕, Escape and an outside press do nothing", async () => {
        const isOpen = open({ dismissable: false });
        await flushPromises();
        expect(closeButton()).toBeUndefined();
        escape();
        await nextTick();
        expect(isOpen.value).toBe(true);
        document.querySelector<HTMLElement>("[data-slot=dialog-overlay]")?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        await nextTick();
        expect(isOpen.value).toBe(true);
        isOpen.value = false;
        await flushPromises();
        expect(document.querySelector("[role=dialog]")).toBeNull();
    });

    it("closes on Escape and marks it handled, so an app's own Escape on the window stands back", async () => {
        const isOpen = open();
        await flushPromises();
        const seen: boolean[] = [];
        const onWindow = (event: KeyboardEvent) => seen.push(event.defaultPrevented);
        window.addEventListener("keydown", onWindow);
        escape();
        window.removeEventListener("keydown", onWindow);
        await nextTick();
        expect(isOpen.value).toBe(false);
        expect(seen).toEqual([true]);
    });

    it("lets the caller place the focus on close (closeAutoFocus)", async () => {
        const onCloseAutoFocus = vi.fn((e: Event) => e.preventDefault());
        const isOpen = open({ onCloseAutoFocus });
        await flushPromises();
        isOpen.value = false;
        await flushPromises();
        expect(onCloseAutoFocus).toHaveBeenCalledOnce();
    });
});

describe("DialogScrollContent and SheetContent", () => {
    it("name their ✕ from the app's OpenVue locale too", async () => {
        const dialog = inFrench(() => open({}, DialogScrollContent as typeof DialogContent));
        await flushPromises();
        expect(closeButton()?.textContent).toBe("Fermer");
        dialog.unmount();
        inFrench(() => mount(
            defineComponent(() => () => h(Sheet, { open: true }, () => h(SheetContent, null, () => h(SheetTitle, null, () => "Filters")))),
            { attachTo: document.body },
        ));
        await flushPromises();
        expect(document.querySelector("[data-slot=sheet-close]")?.textContent).toBe("Fermer");
    });
});
