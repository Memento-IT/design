import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox, type ComboboxGroup, type ComboboxOption } from ".";

// What the wrapper adds to OpenVue's AutoComplete: v-model on the value (typed text is a search),
// its own accent-blind filter, groups, the text put back on leaving, Escape that leaves a
// surrounding sheet alone while the list is closed, ↓ that opens it. Placement is the site's.

const USERS: ComboboxOption[] = [
    { value: "ingrid", label: "Ingrid Berg", description: "Fjord Logistikk AS" },
    { value: "ole", label: "Ole Hansen", description: "Nordlys Bygg AS" },
    { value: "aase", label: "Åse Lund", keywords: "finance" },
    { value: "kari", label: "Kari Nilsen", disabled: true },
];

function render (props: Record<string, unknown> = {}, slots = {}) {
    const value = ref<string | null | undefined>(null);
    const wrapper = mount(
        defineComponent(() => () => h(Combobox<ComboboxOption>, {
            "options": USERS,
            "aria-label": "Assignee",
            "modelValue": value.value,
            "onUpdate:modelValue": (v: string | null) => (value.value = v),
            ...props,
        }, slots)),
        { attachTo: document.body, global: { stubs: { transition: false } } },
    );
    return { wrapper, value };
}

const input = () => document.querySelector<HTMLInputElement>("[role=combobox]")!;
const isOpen = () => input().getAttribute("aria-expanded") === "true";
const items = () => [...document.querySelectorAll<HTMLElement>("[role=option][data-slot=combobox-item]")].map(li => li.textContent?.trim());
const highlighted = () => document.querySelector("[data-slot=combobox-item][data-highlighted]")?.textContent?.trim();
/** OpenVue's search, the panel and its hide all run on timers. */
async function settle () {
    await flushPromises();
    await vi.runAllTimersAsync();
    await flushPromises();
}
async function type (text: string) {
    input().focus();
    input().value = text;
    input().dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
}
async function key (code: string, target: HTMLElement = input()) {
    const event = new KeyboardEvent("keydown", { key: code, code, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    await settle();
    return event;
}
async function leave () {
    input().dispatchEvent(new FocusEvent("blur"));
    input().blur();
    await settle();
}

afterEach(() => vi.useRealTimers());

describe("Combobox", () => {
    it("is a named combobox, its input labelled by the box's aria-label and found by id", async () => {
        vi.useFakeTimers();
        render({ id: "assignee", invalid: true });
        await settle();
        expect(input().getAttribute("aria-label")).toBe("Assignee");
        expect(input().id).toBe("assignee");
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(input().getAttribute("aria-expanded")).toBe("false");
        const toggle = document.querySelector<HTMLElement>("[data-slot=combobox-toggle]")!;
        expect(toggle.getAttribute("aria-label")).toBe("Show all");
        expect(toggle.tabIndex).toBe(-1);
    });

    it("filters as it types, ignoring case and accents, on the label, the description and the keywords", async () => {
        vi.useFakeTimers();
        const { value } = render();
        await type("ase");
        expect(isOpen()).toBe(true);
        // It controls the listbox (OpenVue's pointed at the panel around it).
        expect(document.getElementById(input().getAttribute("aria-controls")!)?.getAttribute("role")).toBe("listbox");
        expect(items()).toEqual(["Åse Lund"]);
        await type("NORDLYS");
        expect(items()).toEqual(["Ole Hansen Nordlys Bygg AS"]);
        await type("finance");
        expect(items()).toEqual(["Åse Lund"]);
        // The text typed is a search, not a value.
        expect(value.value).toBeNull();
    });

    it("picks with the arrows and Enter, the value going out through v-model and the label into the field", async () => {
        vi.useFakeTimers();
        const { value } = render();
        await type("n");
        await key("ArrowDown");
        expect(input().getAttribute("aria-activedescendant")).toBe(document.querySelector("[data-highlighted]")?.id);
        await key("ArrowDown");
        expect(highlighted()).toBe("Ole Hansen Nordlys Bygg AS");
        await key("Enter");
        expect(value.value).toBe("ole");
        expect(input().value).toBe("Ole Hansen");
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(input());
    });

    it("shows a value set from outside, and clears it with the clear button", async () => {
        vi.useFakeTimers();
        const { value } = render({ clearable: true });
        value.value = "ingrid";
        await settle();
        expect(input().value).toBe("Ingrid Berg");
        const clear = document.querySelector<HTMLButtonElement>("[data-slot=combobox-clear]")!;
        expect(clear.getAttribute("aria-label")).toBe("Clear");
        clear.click();
        await settle();
        expect(value.value).toBeNull();
        expect(input().value).toBe("");
    });

    it("on leaving, puts back the picked item's label over a text that names nothing", async () => {
        vi.useFakeTimers();
        const { value } = render();
        value.value = "ingrid";
        await settle();
        await type("zzz");
        await leave();
        expect(value.value).toBe("ingrid");
        expect(input().value).toBe("Ingrid Berg");
    });

    it("on leaving, picks the item a text names exactly, and empties on an empty text", async () => {
        vi.useFakeTimers();
        const { value } = render();
        await type("ase lund");
        await leave();
        expect(value.value).toBe("aase");
        expect(input().value).toBe("Åse Lund");
        await type("");
        await leave();
        expect(value.value).toBeNull();
        // A disabled item is never picked, even named exactly.
        await type("Kari Nilsen");
        await leave();
        expect(value.value).toBeNull();
        expect(input().value).toBe("");
    });

    it("Escape closes the open list, puts back the label and is marked handled; closed, it is left alone", async () => {
        vi.useFakeTimers();
        const { value } = render();
        value.value = "ole";
        await settle();
        await type("in");
        expect(isOpen()).toBe(true);
        const open = await key("Escape");
        expect(open.defaultPrevented).toBe(true);
        expect(isOpen()).toBe(false);
        expect(input().value).toBe("Ole Hansen");
        const closed = await key("Escape");
        expect(closed.defaultPrevented).toBe(false);
    });

    it("↓ on a closed field opens the whole list, as the dropdown button does", async () => {
        vi.useFakeTimers();
        const search = vi.fn();
        render({ onSearch: search });
        input().focus();
        await key("ArrowDown");
        expect(isOpen()).toBe(true);
        expect(items()).toHaveLength(4);
        await key("Escape");
        document.querySelector<HTMLElement>("[data-slot=combobox-toggle]")!.click();
        await settle();
        expect(isOpen()).toBe(true);
        expect(items()).toHaveLength(4);
        expect(search).toHaveBeenLastCalledWith("");
    });

    it("says so when nothing matches", async () => {
        vi.useFakeTimers();
        render({ emptyMessage: "No user" });
        await type("xyz");
        expect(isOpen()).toBe(true);
        expect(items()).toEqual([]);
        expect(document.querySelector("[data-slot=combobox-empty]")?.textContent?.trim()).toBe("No user");
    });

    it("lists groups under their headings, drops the ones the search empties, and names each item with its group", async () => {
        vi.useFakeTimers();
        const groups: ComboboxGroup[] = [
            { heading: "", options: [{ value: "srv-01", label: "srv-fjord-01" }] },
            { heading: "Nordlys Bygg AS", options: [{ value: "srv-02", label: "srv-nordlys-01", description: "Print server" }, { value: "srv-03", label: "srv-nordlys-02" }] },
        ];
        const { value } = render({ options: groups });
        await type("nordlys");
        const headings = [...document.querySelectorAll("[data-pc-section=optiongroup]")].map(el => el.textContent?.trim());
        expect(headings).toEqual(["Nordlys Bygg AS"]);
        expect(document.querySelector("[data-pc-section=optiongroup]")?.getAttribute("aria-hidden")).toBe("true");
        expect([...document.querySelectorAll("[data-slot=combobox-item]")].map(li => li.getAttribute("aria-label"))).toEqual([
            "srv-nordlys-01 Print server, Nordlys Bygg AS",
            "srv-nordlys-02, Nordlys Bygg AS",
        ]);
        await key("ArrowDown");
        await key("Enter");
        expect(value.value).toBe("srv-02");
        await type("fjord");
        expect(items()).toEqual(["srv-fjord-01"]);
        expect(document.querySelector("[data-slot=combobox-item]")?.getAttribute("aria-label")).toBe("srv-fjord-01");
    });

    it("leaves the search to the app with filter off", async () => {
        vi.useFakeTimers();
        const search = vi.fn();
        const results = ref<ComboboxOption[]>([]);
        const value = ref<string | null>(null);
        mount(defineComponent(() => () => h(Combobox<ComboboxOption>, {
            "options": results.value,
            "filter": false,
            "modelValue": value.value,
            "onUpdate:modelValue": (v: string | null) => (value.value = v),
            "onSearch": (q: string) => {
                search(q);
                results.value = USERS.slice(0, 2);
            },
        })), { attachTo: document.body, global: { stubs: { transition: false } } });
        await type("zz");
        expect(search).toHaveBeenCalledWith("zz");
        expect(items()).toHaveLength(2);
        await key("ArrowDown");
        await key("Enter");
        expect(value.value).toBe("ingrid");
        // Gone from the results, the picked item still shows.
        results.value = [];
        await settle();
        expect(input().value).toBe("Ingrid Berg");
    });

    it("keeps its own value unbound, and draws the leading mark in the list and the field", async () => {
        vi.useFakeTimers();
        mount(Combobox<ComboboxOption>, {
            props: { options: USERS, defaultValue: "ole" },
            slots: { leading: ({ option }: { option: ComboboxOption }) => h("i", { "data-mark": option.value }) },
            attachTo: document.body,
            global: { stubs: { transition: false } },
        });
        await settle();
        expect(input().value).toBe("Ole Hansen");
        expect(document.querySelector("[data-slot=combobox] > span [data-mark]")?.getAttribute("data-mark")).toBe("ole");
        await type("ingrid");
        expect(document.querySelector("[data-slot=combobox] > span [data-mark]")).toBeNull();
        expect(document.querySelector("[data-slot=combobox-item] [data-mark]")?.getAttribute("data-mark")).toBe("ingrid");
        await key("ArrowDown");
        await key("Enter");
        expect(input().value).toBe("Ingrid Berg");
        expect(document.querySelector("[data-slot=combobox] > span [data-mark]")?.getAttribute("data-mark")).toBe("ingrid");
    });
});
