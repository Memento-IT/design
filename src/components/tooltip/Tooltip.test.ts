import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Sheet, SheetContent, SheetTitle } from "../sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip";

const tip = (label: string) =>
    h(Tooltip, null, () => [
        h(TooltipTrigger, { asChild: true }, () => h("button", { "type": "button", "data-testid": label }, label)),
        h(TooltipContent, null, () => h("p", `${label} tip`)),
    ]);

const pointer = (type: string, pointerType = "mouse", at: { x?: number; y?: number } = {}) =>
    new PointerEvent(type, { bubbles: true, pointerType, clientX: at.x ?? 0, clientY: at.y ?? 0 });
/** The pointer moving over the page at a point (nothing is laid out: the rectangles are stubbed). */
const moveTo = (x: number, y: number, target: Element = document.body) => target.dispatchEvent(pointer("pointermove", "mouse", { x, y }));
const rect = (el: Element, left: number, top: number, width: number, height: number) =>
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue(new DOMRect(left, top, width, height));
const button = (label: string) => document.querySelector<HTMLButtonElement>(`[data-testid="${label}"]`)!;
const shown = () => document.querySelector('[role="tooltip"]');

describe("Tooltip", () => {
    it("opens after the delay on hover, at once within the skip-delay, never on touch, at once on keyboard focus", async () => {
        vi.useFakeTimers();
        mount(defineComponent(() => () => h(TooltipProvider, { delayDuration: 400 }, () => [tip("a"), tip("b")])), { attachTo: document.body });

        button("a").dispatchEvent(pointer("pointermove"));
        vi.advanceTimersByTime(399);
        await nextTick();
        expect(shown()).toBeNull();
        vi.advanceTimersByTime(1);
        await nextTick();
        expect(shown()?.textContent).toBe("a tip");
        expect(shown()?.getAttribute("data-state")).toBe("delayed-open");
        expect(button("a").getAttribute("aria-describedby")).toBe(shown()?.id);

        // Straight on to the next: no delay.
        button("a").dispatchEvent(pointer("pointerleave"));
        button("b").dispatchEvent(pointer("pointermove"));
        await nextTick();
        expect(shown()?.textContent).toBe("b tip");
        expect(shown()?.getAttribute("data-state")).toBe("instant-open");

        // Once the skip-delay has passed, the delay again.
        button("b").dispatchEvent(pointer("pointerleave"));
        moveTo(500, 500);
        await nextTick();
        expect(shown()).toBeNull();
        vi.advanceTimersByTime(300);
        button("a").dispatchEvent(pointer("pointermove"));
        await nextTick();
        expect(shown()).toBeNull();
        button("a").dispatchEvent(pointer("pointerleave"));

        // A touch: neither the move nor the focus the tap gives opens it.
        button("b").dispatchEvent(pointer("pointermove", "touch"));
        button("b").dispatchEvent(pointer("pointerdown", "touch"));
        button("b").focus();
        vi.advanceTimersByTime(1000);
        await nextTick();
        expect(shown()).toBeNull();
        document.dispatchEvent(pointer("pointerup", "touch"));
        button("b").blur();

        // The keyboard: at once.
        button("a").focus();
        await nextTick();
        expect(shown()?.textContent).toBe("a tip");
        button("a").blur();
        await nextTick();
        expect(shown()).toBeNull();
    });

    it("stays open while the pointer crosses onto it and rests there, and closes once it leaves both (SC 1.4.13)", async () => {
        vi.useFakeTimers();
        mount(defineComponent(() => () => h(TooltipProvider, null, () => tip("a"))), { attachTo: document.body });
        const hover = async () => {
            button("a").dispatchEvent(pointer("pointermove"));
            vi.advanceTimersByTime(0);
            await nextTick();
        };
        await hover();
        // The trigger at 100–140 × 100–120, its tooltip above it at 80–160 × 60–86.
        rect(button("a"), 100, 100, 40, 20);
        rect(shown()!, 80, 60, 80, 26);

        // Out by the top edge and across the gap: open; onto the tooltip and resting there: open.
        button("a").dispatchEvent(pointer("pointerleave", "mouse", { x: 120, y: 100 }));
        moveTo(118, 93);
        moveTo(110, 88);
        await nextTick();
        expect(shown()).not.toBeNull();
        moveTo(100, 70, shown()!.querySelector("p")!);
        await nextTick();
        expect(shown()).not.toBeNull();

        // Off the tooltip back to the trigger: open; then off the trigger by its bottom edge, away from the
        // tooltip: closed at once.
        shown()!.dispatchEvent(pointer("pointerleave", "mouse", { x: 120, y: 86 }));
        moveTo(121, 95);
        await nextTick();
        expect(shown()).not.toBeNull();
        moveTo(120, 110, button("a"));
        button("a").dispatchEvent(pointer("pointerleave", "mouse", { x: 120, y: 120 }));
        moveTo(120, 126);
        await nextTick();
        expect(shown()).toBeNull();

        // Off the tooltip into the page, away from the trigger: closed; and Escape closes it while the
        // pointer is on it.
        await hover();
        rect(shown()!, 80, 60, 80, 26);
        button("a").dispatchEvent(pointer("pointerleave", "mouse", { x: 120, y: 100 }));
        moveTo(100, 70, shown()!);
        shown()!.dispatchEvent(pointer("pointerleave", "mouse", { x: 80, y: 70 }));
        moveTo(70, 70);
        await nextTick();
        expect(shown()).toBeNull();
        button("a").dispatchEvent(pointer("pointerleave"));
        await hover();
        rect(shown()!, 80, 60, 80, 26);
        button("a").dispatchEvent(pointer("pointerleave", "mouse", { x: 120, y: 100 }));
        moveTo(100, 70, shown()!);
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await nextTick();
        expect(shown()).toBeNull();
    });

    it("closes on Escape and leaves the sheet it is in open", async () => {
        const open = ref(true);
        mount(
            defineComponent(() => () =>
                h(TooltipProvider, null, () =>
                    h(Sheet, { "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () =>
                        h(SheetContent, null, () => [h(SheetTitle, null, () => "Navigation"), tip("settings")]),
                    ),
                ),
            ),
            { attachTo: document.body },
        );
        await nextTick();
        button("settings").focus();
        await nextTick();
        expect(shown()).not.toBeNull();

        document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await nextTick();
        expect(shown()).toBeNull();
        expect(open.value).toBe(true);

        document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await nextTick();
        expect(open.value).toBe(false);
    });
});
