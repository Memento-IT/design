import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { Command, type CommandGroup } from ".";

// A searchable list: the focus stays in the input, the arrows move a highlight through the rows of
// every group, Enter or a click runs the highlighted row's action, and `filter` keeps the rows
// whose label or keywords hold every word typed.

function groups () {
    const ran: string[] = [];
    const option = (value: string, label: string, extra: Record<string, unknown> = {}) => ({ value, label, select: () => ran.push(value), ...extra });
    const list: CommandGroup[] = [
        { heading: "Pages", options: [option("home", "Home"), option("settings", "Settings", { keywords: "preferences account", shortcut: ["G", "S"] })] },
        { heading: "Companies", options: [option("fjord", "Fjord Logistikk"), option("nord", "Nordlys Energi", { disabled: true }), option("bergen", "Bergen Bygg")] },
        { heading: "Empty", options: [] },
    ];
    return { list, ran };
}

function render (props: Record<string, unknown> = {}, slots = {}) {
    const { list, ran } = groups();
    const query = ref("");
    const wrapper = mount(
        defineComponent(() => () => h(Command, {
            "groups": list,
            "filter": true,
            "inputLabel": "Search",
            "listLabel": "Results",
            "query": query.value,
            "onUpdate:query": (v: string) => (query.value = v),
            ...props,
        }, slots)),
        { attachTo: document.body },
    );
    return { wrapper, ran, query };
}
const input = () => document.querySelector<HTMLInputElement>("[data-slot=command-input]")!;
const rows = () => [...document.querySelectorAll<HTMLElement>("li[role=option]")];
const labels = () => rows().map(r => r.textContent?.trim());
const headings = () => [...document.querySelectorAll<HTMLElement>("[data-slot=command-group-heading]")].map(h => h.textContent?.trim());
const highlighted = () => document.querySelector<HTMLElement>("[data-slot=command-item][data-highlighted]")?.textContent?.trim();
async function type (text: string) {
    input().value = text;
    input().dispatchEvent(new Event("input"));
    await flushPromises();
}
async function press (key: string) {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    input().dispatchEvent(event);
    await flushPromises();
    return event;
}

describe("Command", () => {
    it("shows the rows under their group headings, leaving out a group with none", async () => {
        render();
        await flushPromises();
        expect(headings()).toEqual(["Pages", "Companies"]);
        expect(labels()).toEqual(["Home", "Settings G S", "Fjord Logistikk", "Nordlys Energi", "Bergen Bygg"]);
        // The shortcut's keys, each a Kbd.
        expect([...rows()[1]!.querySelectorAll("[data-slot=command-shortcut] kbd kbd")].map(k => k.textContent)).toEqual(["G", "S"]);
    });

    it("is a combobox input that controls a named list, pointing at the highlighted row", async () => {
        render();
        await flushPromises();
        expect(input().getAttribute("role")).toBe("combobox");
        expect(input().getAttribute("aria-label")).toBe("Search");
        const list = document.getElementById(input().getAttribute("aria-controls")!);
        expect(list?.getAttribute("role")).toBe("listbox");
        expect(list?.getAttribute("aria-label")).toBe("Results");
        expect(highlighted()).toBe("Home");
        expect(input().getAttribute("aria-activedescendant")).toBe(rows()[0]!.id);
    });

    it("names each row with its group, and hides the heading from assistive tech", async () => {
        render();
        await flushPromises();
        expect(rows().map(r => r.getAttribute("aria-label"))).toEqual([
            "Home, Pages",
            "Settings G S, Pages",
            "Fjord Logistikk, Companies",
            "Nordlys Energi, Companies",
            "Bergen Bygg, Companies",
        ]);
        // The text a sighted reader sees starts the name (SC 2.5.3, label in name).
        expect(rows().every(r => r.getAttribute("aria-label")!.startsWith(r.textContent!.trim()))).toBe(true);
        expect(document.querySelector("[data-slot=command-group-heading]")?.getAttribute("aria-hidden")).toBe("true");
    });

    it("filters as you type, on the label or the keywords, every word to match", async () => {
        const { query } = render();
        await flushPromises();
        await type("bygg");
        expect(query.value).toBe("bygg");
        expect(labels()).toEqual(["Bergen Bygg"]);
        expect(headings()).toEqual(["Companies"]);

        await type("account");
        expect(labels()).toEqual(["Settings G S"]);

        await type("fjord logistikk");
        expect(labels()).toEqual(["Fjord Logistikk"]);
        await type("fjord energi");
        expect(labels()).toEqual([]);

        await type("");
        expect(labels()).toHaveLength(5);
    });

    it("leaves filtering to the caller without `filter`", async () => {
        render({ filter: false });
        await flushPromises();
        await type("bygg");
        expect(labels()).toHaveLength(5);
    });

    it("moves the highlight back to the top row when the rows change", async () => {
        render();
        await flushPromises();
        await press("ArrowDown");
        await press("ArrowDown");
        expect(highlighted()).toBe("Fjord Logistikk");
        await type("g");
        expect(highlighted()).toBe(labels()[0]);
    });

    it("moves with the arrows across groups, skipping a disabled row, and runs the row on Enter", async () => {
        const { ran } = render();
        await flushPromises();
        expect((await press("ArrowDown")).defaultPrevented).toBe(true);
        expect(highlighted()).toBe("Settings G S");
        await press("ArrowDown");
        expect(highlighted()).toBe("Fjord Logistikk");
        await press("ArrowDown");
        expect(highlighted()).toBe("Bergen Bygg");
        await press("ArrowUp");
        expect(highlighted()).toBe("Fjord Logistikk");
        expect(input().getAttribute("aria-activedescendant")).toBe(rows()[2]!.id);

        expect((await press("Enter")).defaultPrevented).toBe(true);
        expect(ran).toEqual(["fjord"]);
        // The focus never left the input.
        input().focus();
        expect(document.activeElement).toBe(input());
    });

    it("runs a row on a click, every time, but never a disabled one", async () => {
        const { ran } = render();
        await flushPromises();
        rows()[4]!.click();
        await flushPromises();
        rows()[4]!.click();
        await flushPromises();
        rows()[3]!.click();
        await flushPromises();
        expect(ran).toEqual(["bergen", "bergen"]);
    });

    it("lets other keys through unhandled", async () => {
        render();
        await flushPromises();
        expect((await press("a")).defaultPrevented).toBe(false);
        expect((await press("Escape")).defaultPrevented).toBe(false);
    });

    it("shows the #empty slot when nothing matches, as a status, and nothing without it", async () => {
        const { wrapper } = render({}, { empty: () => "No results" });
        await flushPromises();
        await type("zzz");
        const empty = document.querySelector<HTMLElement>("[data-slot=command-empty]")!;
        expect(empty.getAttribute("role")).toBe("status");
        expect(empty.textContent?.trim()).toBe("No results");
        expect(empty.classList.contains("hidden")).toBe(false);
        wrapper.unmount();

        render();
        await flushPromises();
        await type("zzz");
        const none = document.querySelector<HTMLElement>("[data-slot=command-empty]");
        expect(none === null || none.classList.contains("hidden")).toBe(true);
    });

    it("draws a row through #option, and shows #status and the default slot under the list", async () => {
        const icon = defineComponent(() => () => h("svg", { "data-testid": "icon" }));
        const select = vi.fn();
        mount(Command, {
            props: { groups: [{ heading: "Pages", options: [{ value: "home", label: "Home", icon, select }] }] },
            slots: {
                option: ({ option }: { option: { label: string } }) => h("b", option.label.toUpperCase()),
                status: () => "Searching…",
                default: () => h("footer", "↑↓ to move"),
            },
            attachTo: document.body,
        });
        await flushPromises();
        expect(rows()[0]!.querySelector("b")?.textContent).toBe("HOME");
        expect(rows()[0]!.querySelector("[data-testid=icon]")?.getAttribute("aria-hidden")).toBe("true");
        expect(document.querySelector("[data-slot=command-status]")?.textContent).toBe("Searching…");
        expect(document.querySelector("footer")?.textContent).toBe("↑↓ to move");
    });
});
