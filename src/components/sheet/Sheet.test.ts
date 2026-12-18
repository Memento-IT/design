import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from "../sheet";

describe("Sheet", () => {
    it("closes on Escape, marked handled, and gives the focus back to what had it, unless closeAutoFocus is prevented", async () => {
        const open = ref(false);
        let prevent = false;
        mount(
            defineComponent(() => () => [
                h("button", { type: "button", id: "opener" }, "Open"),
                h("button", { type: "button", id: "row" }, "Row"),
                h(Sheet, { "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () =>
                    h(SheetContent, { onCloseAutoFocus: (e: Event) => prevent && e.preventDefault() }, () => h(SheetTitle, null, () => "Item")),
                ),
            ]),
            { attachTo: document.body },
        );
        const opener = document.getElementById("opener")!;

        for (const prevented of [false, true]) {
            prevent = prevented;
            opener.focus();
            open.value = true;
            await nextTick();
            await nextTick();
            expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
            const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
            document.activeElement!.dispatchEvent(escape);
            await nextTick();
            expect(open.value).toBe(false);
            // Marked handled: an app's own Escape on the window stands back.
            expect(escape.defaultPrevented).toBe(true);
            expect(document.activeElement === opener).toBe(!prevented);
        }
    });
});

// What a sheet looks like as it comes and goes, and its ✕. The classes are what is checked here; the
// site's gates see them drawn.
describe("Sheet — its backdrop, its motion and its ✕", () => {
    let wrapper: { unmount: () => void } | undefined;
    afterEach(() => wrapper?.unmount());

    async function openOn (side: "right" | "bottom") {
        wrapper?.unmount();
        wrapper = mount(
            defineComponent(() => () =>
                h(Sheet, { open: true }, () => h(SheetContent, { side }, () => h(SheetHeader, null, () => h(SheetTitle, null, () => "Item")))),
            ),
            { attachTo: document.body },
        );
        await nextTick();
        await nextTick();
        return {
            mask: document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!,
            panel: document.querySelector<HTMLElement>('[data-slot="sheet-content"]')!,
            close: document.querySelector<HTMLElement>('[data-slot="sheet-close"]')!,
        };
    }

    it("dims the page less behind a sheet from the side, read against the page beside it", async () => {
        expect((await openOn("right")).mask.className).toContain("bg-scrim-beside");
        const bottom = (await openOn("bottom")).mask.className;
        expect(bottom).toContain("bg-scrim");
        expect(bottom).not.toContain("bg-scrim-beside");
    });

    it("slides 400 ms in and 300 ms out, its backdrop fading on the same curve and times", async () => {
        const { mask, panel } = await openOn("right");
        for (const el of [mask, panel]) {
            expect(el.className).toContain("ease-drawer");
            expect(el.className).toContain("duration-(--motion-drawer-out)");
            expect(el.dataset.reducedMotion).toBe("fade");
        }
        expect(panel.className).toContain("data-[state=open]:duration-(--motion-drawer-in)");
        expect(mask.className).toContain("duration-(--motion-drawer-in)");
    });

    it("draws its ✕ as an icon button, named, with a hit area under a mouse too", async () => {
        const { close } = await openOn("right");
        expect(close.tagName).toBe("BUTTON");
        expect(close.className).toContain("size-8");
        expect(close.className).toContain("pointer-fine:after:-inset-1.5");
        expect(close.textContent).toContain("Close");
    });

    it("titles it at the dialog's size", async () => {
        await openOn("right");
        expect(document.querySelector('[data-slot="sheet-title"]')!.className).toContain("text-lg");
    });
});

// The bottom sheet's drag to dismiss. Nothing is laid out here: the panel's height is given, and
// each pointer event carries its own time, so distance and speed are what the test says.
describe("SheetContent side=bottom", () => {
    async function openSheet (contentProps: Record<string, unknown> = {}, side: "top" | "right" | "bottom" | "left" = "bottom") {
        const open = ref(true);
        const updates: boolean[] = [];
        mount(
            defineComponent(() => () =>
                h(Sheet, { "open": open.value, "onUpdate:open": (v: boolean) => { updates.push(v); open.value = v; } }, () =>
                    h(SheetContent, { side, ...contentProps }, () => [
                        h(SheetHeader, null, () => [h(SheetTitle, null, () => "Filter tickets"), h("button", { type: "button", id: "reset" }, "Reset")]),
                        h(SheetBody, null, () => h("p", { id: "body" }, "Rows")),
                    ]),
                ),
            ),
            { attachTo: document.body },
        );
        await nextTick();
        await nextTick();
        const panel = document.querySelector<HTMLElement>('[data-slot="sheet-content"]')!;
        Object.defineProperty(panel, "offsetHeight", { configurable: true, value: 600 });
        return { open, updates, panel };
    }

    function pointer (target: Element, type: string, y: number, t: number) {
        const event = new PointerEvent(type, { bubbles: true, cancelable: true, clientY: y, pointerId: 1, pointerType: "touch", isPrimary: true });
        Object.defineProperty(event, "timeStamp", { value: t });
        target.dispatchEvent(event);
    }

    /** A drag from `from`: down by `dy` over `ms`, in ten moves. */
    async function dragFrom (from: Element, dy: number, ms: number) {
        pointer(from, "pointerdown", 100, 0);
        for (let i = 1; i <= 10; i++) pointer(from, "pointermove", 100 + (dy * i) / 10, (ms * i) / 10);
        pointer(from, "pointerup", 100 + dy, ms);
        await nextTick();
    }

    const handle = () => document.querySelector('[data-slot="sheet-handle"]')!;
    const header = () => document.querySelector('[data-slot="sheet-header"]')!;

    it("draws a decorative grab handle from the bottom only", async () => {
        await openSheet();
        expect(handle().getAttribute("aria-hidden")).toBe("true");
        expect(document.querySelector('[data-slot="sheet-content"]')!.className).toContain("rounded-t-xl");
    });

    for (const side of ["right", "left", "top"] as const) {
        it(`draws no handle from the ${side}`, async () => {
            await openSheet({}, side);
            expect(document.querySelector('[data-slot="sheet-content"]')).not.toBeNull();
            expect(document.querySelector('[data-slot="sheet-handle"]')).toBeNull();
        });
    }

    it("closes when the handle is dragged down past 30% of its height", async () => {
        const { updates, panel } = await openSheet();
        await dragFrom(handle(), 200, 1000);
        expect(updates).toEqual([false]);
        expect(panel.style.transform).toBe("translate3d(0, 200px, 0)");
    });

    it("closes on a quick flick of the header, however short", async () => {
        const { updates } = await openSheet();
        await dragFrom(header(), 60, 60);
        expect(updates).toEqual([false]);
    });

    it("springs back from a short slow drag, and a tap stays a tap", async () => {
        const { updates, panel } = await openSheet();
        await dragFrom(header(), 100, 1000);
        expect(updates).toEqual([]);
        expect(panel.style.transform).toBe("");

        // Under 4px: not a drag, nothing moves.
        await dragFrom(header(), 3, 50);
        expect(updates).toEqual([]);
        expect(panel.style.transform).toBe("");
    });

    it("leaves the header's controls and the body alone", async () => {
        const { updates } = await openSheet();
        await dragFrom(document.getElementById("reset")!, 300, 200);
        await dragFrom(document.getElementById("body")!, 300, 200);
        expect(updates).toEqual([]);
    });

    it("only gives upwards, with resistance", async () => {
        const { updates, panel } = await openSheet();
        pointer(handle(), "pointerdown", 300, 0);
        pointer(handle(), "pointermove", 0, 500);
        const moved = Number(/translate3d\(0, (-?[\d.]+)px/.exec(panel.style.transform)?.[1]);
        expect(moved).toBeLessThan(0);
        expect(moved).toBeGreaterThan(-16);
        pointer(handle(), "pointerup", 0, 500);
        await nextTick();
        expect(updates).toEqual([]);
    });

    it("never closes by drag, Escape or the ✕ when not dismissable", async () => {
        const { updates, panel } = await openSheet({ dismissable: false });
        await dragFrom(handle(), 400, 100);
        expect(updates).toEqual([]);
        expect(panel.style.transform).toBe("");
        expect(document.querySelector('[data-slot="sheet-close"]')).toBeNull();
        panel.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await nextTick();
        expect(updates).toEqual([]);
    });

    it("springs back when the app keeps it open", async () => {
        const open = ref(true);
        mount(
            defineComponent(() => () =>
                h(Sheet, { "open": open.value, "onUpdate:open": () => {} }, () =>
                    h(SheetContent, { side: "bottom" }, () => h(SheetHeader, null, () => h(SheetTitle, null, () => "Unsaved"))),
                ),
            ),
            { attachTo: document.body },
        );
        await nextTick();
        await nextTick();
        const panel = document.querySelector<HTMLElement>('[data-slot="sheet-content"]')!;
        Object.defineProperty(panel, "offsetHeight", { configurable: true, value: 600 });
        await dragFrom(handle(), 300, 1000);
        await nextTick();
        expect(panel.isConnected).toBe(true);
        expect(panel.style.transform).toBe("");
    });
});
