import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Sheet, SheetContent, SheetTitle } from "../sheet";

describe("Sheet", () => {
    it("gives the focus back to what had it on close, unless closeAutoFocus is prevented", async () => {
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
            document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
            await nextTick();
            expect(open.value).toBe(false);
            expect(document.activeElement === opener).toBe(!prevented);
        }
    });
});
