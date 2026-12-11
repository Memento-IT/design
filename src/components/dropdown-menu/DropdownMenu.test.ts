import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it, vi } from "vitest";
import { DropdownMenu, type DropdownMenuEntry } from ".";

// What the wrapper adds to OpenVue's Menu: the items API, the page blocked while open, typeahead,
// the Escape a surrounding sheet must not see. Placement and motion are e2e's (no layout here).

const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/:p(.*)*", component: { render: () => null } }] });

async function open (items: DropdownMenuEntry[], props: Record<string, unknown> = {}) {
    const wrapper = mount(
        defineComponent(() => () => h(DropdownMenu, { items, ...props }, { default: () => h("button", { "type": "button", "data-testid": "trigger" }, "More") })),
        { attachTo: document.body, global: { plugins: [router], stubs: { transition: false } } },
    );
    await wrapper.find('[data-testid="trigger"]').trigger("keydown", { key: "Enter" });
    await flushPromises();
    return wrapper;
}
/** Open as the trigger says (the closing panel stays in the DOM until its motion's frame). */
const isOpen = () => document.querySelector('[aria-haspopup="menu"]')?.getAttribute("aria-expanded") === "true";
const rows = () => [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
const highlighted = () => document.querySelector("[data-highlighted]")?.textContent?.trim();
const list = () => document.querySelector<HTMLElement>('[role="menu"]')!;
const press = async (key: string) => {
    list().dispatchEvent(new KeyboardEvent("keydown", { key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, bubbles: true, cancelable: true }));
    await flushPromises();
};

describe("DropdownMenu", () => {
    it("draws its entries: items, links, a label, a separator, a checkbox and a radio group, and runs the picked one", async () => {
        const select = vi.fn();
        const pick = vi.fn();
        const toggle = vi.fn();
        await open([
            { label: "Run", items: [{ label: "Open", shortcut: "↵", select, attrs: { "data-action": "open" } }, { label: "Page", to: "/x", testid: "page" }] },
            { separator: true },
            { type: "checkbox", label: "Wrap", checked: "indeterminate", onUpdate: toggle },
            { type: "radio", value: "b", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }], onUpdate: pick },
            { label: "Gone", disabled: true },
        ]);
        expect(rows().map(r => [r.getAttribute("role"), r.textContent?.trim()])).toEqual([
            ["menuitem", "Open↵"],
            ["menuitem", "Page"],
            ["menuitemcheckbox", "Wrap"],
            ["menuitemradio", "A"],
            ["menuitemradio", "B"],
            ["menuitem", "Gone"],
        ]);
        expect(document.querySelector('[data-slot="dropdown-menu-label"]')?.textContent?.trim()).toBe("Run");
        expect(document.querySelector('[role="separator"]')).not.toBeNull();
        expect(document.querySelector('[data-testid="page"]')?.getAttribute("href")).toBe("/x");
        expect(rows()[3]!.getAttribute("aria-checked")).toBe("false");
        expect(rows()[4]!.getAttribute("aria-checked")).toBe("true");
        expect(rows()[2]!.getAttribute("aria-checked")).toBe("mixed");

        document.querySelector<HTMLElement>('[data-action="open"]')!.click();
        await flushPromises();
        expect(select).toHaveBeenCalledOnce();
        expect(isOpen()).toBe(false);
    });

    it("turns an indeterminate checkbox on, picks a radio, and stays open for keepOpen", async () => {
        const toggle = vi.fn();
        const pick = vi.fn();
        await open([
            { type: "checkbox", label: "Wrap", checked: "indeterminate", onUpdate: toggle, keepOpen: true },
            { type: "radio", value: "b", options: [{ value: "a", label: "A" }], onUpdate: pick },
        ]);
        rows()[0]!.click();
        await flushPromises();
        expect(toggle).toHaveBeenCalledWith(true);
        expect(isOpen()).toBe(true);
        rows()[1]!.click();
        await flushPromises();
        expect(pick).toHaveBeenCalledWith("a");
        expect(isOpen()).toBe(false);
    });

    it("blocks the page while open, unless modal is false, and gives it back on close", async () => {
        const w = await open([{ label: "One" }]);
        expect(document.body.style.pointerEvents).toBe("none");
        await press("Escape");
        expect(isOpen()).toBe(false);
        expect(document.body.style.pointerEvents).toBe("");
        w.unmount();

        await open([{ label: "One" }], { modal: false });
        expect(document.body.style.pointerEvents).toBe("");
    });

    it("moves the highlight to the next item starting with a typed letter", async () => {
        await open([{ label: "Park" }, { label: "Close" }, { label: "Close as not planned" }, { label: "Copy", disabled: true }, { label: "Reopen" }]);
        expect(highlighted()).toBe("Park");
        await press("c");
        expect(highlighted()).toBe("Close");
        await press("c");
        expect(highlighted()).toBe("Close as not planned");
        await press("c"); // past the disabled one, round to the first
        expect(highlighted()).toBe("Close");
        await press("r"); // "cccr" spells nothing: "r" alone
        expect(highlighted()).toBe("Reopen");
    });

    it("keeps Escape from the sheet or dialog it was opened from and gives the focus back to the trigger", async () => {
        const w = await open([{ label: "One" }]);
        const outer = vi.fn();
        document.addEventListener("keydown", e => outer(e.defaultPrevented));
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(outer).toHaveBeenCalledWith(true);
        expect(document.activeElement).toBe(w.find('[data-testid="trigger"]').element);
    });

    it("opens and closes with v-model:open", async () => {
        const shown = ref(true);
        mount(
            defineComponent(() => () =>
                h(DropdownMenu, { "items": [{ label: "One" }], "open": shown.value, "onUpdate:open": (v: boolean) => (shown.value = v) }, { default: () => h("button", "More") }),
            ),
            { attachTo: document.body, global: { plugins: [router], stubs: { transition: false } } },
        );
        await flushPromises();
        expect(isOpen()).toBe(true);
        shown.value = false;
        await flushPromises();
        expect(isOpen()).toBe(false);
    });
});
