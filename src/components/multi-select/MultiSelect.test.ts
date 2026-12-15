import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { MultiSelect } from ".";
import { Dialog, DialogContent, DialogTitle } from "../dialog";

const OPTIONS = [
    { value: "srv-fjord-01", label: "srv-fjord-01" },
    { value: "srv-bygg-02", label: "srv-bygg-02" },
    { value: "srv-nordlys-01", label: "srv-nordlys-01" },
    { value: "srv-old-09", label: "srv-old-09", disabled: true },
];

function bound (props: Record<string, unknown> = {}, initial: string[] = []) {
    const value = ref<string[]>(initial);
    const wrapper = mount(
        defineComponent(() => () => h(MultiSelect, { "options": OPTIONS, "modelValue": value.value, "onUpdate:modelValue": (v: unknown) => (value.value = v as string[]), ...props })),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const combobox = () => document.querySelector<HTMLInputElement>("input[role=combobox]")!;
const isOpen = () => combobox().getAttribute("aria-expanded") === "true";
const items = () => [...document.querySelectorAll<HTMLElement>("[data-slot=multi-select-item]")];
const item = (label: string) => items().find(i => i.textContent?.trim() === label)!;
const chips = () => [...document.querySelectorAll("[data-slot=multi-select-chip]")].map(c => c.textContent?.trim());
const key = (k: string, el: Element = combobox()) => {
    const event = new KeyboardEvent("keydown", { key: k, code: k, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
};
/** OpenVue hides the list a task later. */
const afterHide = async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
    await flushPromises();
};
async function openList () {
    combobox().focus();
    key("ArrowDown");
    await flushPromises();
}

describe("MultiSelect", () => {
    it("picks several, keeps the list open, and shows them as chips then +N, or as a count", async () => {
        const { wrapper, value } = bound({ placeholder: "All servers" });
        expect(document.querySelector("[data-slot=multi-select-value]")?.textContent?.trim()).toBe("All servers");
        await openList();
        expect(isOpen()).toBe(true);
        item("srv-fjord-01").click();
        item("srv-nordlys-01").click();
        item("srv-bygg-02").click();
        await flushPromises();
        expect(isOpen()).toBe(true);
        // The model in the order picked; the chips in the list's.
        expect(value.value).toEqual(["srv-fjord-01", "srv-nordlys-01", "srv-bygg-02"]);
        expect(item("srv-bygg-02").getAttribute("aria-selected")).toBe("true");
        expect(chips()).toEqual(["srv-fjord-01", "srv-bygg-02", "+1"]);
        // The combobox carries what is picked, for a screen reader.
        expect(combobox().value).toBe("srv-fjord-01, srv-bygg-02, srv-nordlys-01");
        // A row that cannot be picked is not.
        item("srv-old-09").click();
        await flushPromises();
        expect(value.value).toHaveLength(3);

        await wrapper.unmount();
        bound({ display: "count", selectedLabel: "{0} servers" }, ["srv-fjord-01", "srv-bygg-02"]);
        expect(document.querySelector("[data-slot=multi-select-value]")?.textContent?.trim()).toBe("2 servers");
    });

    it("empties a clearable one from its ✕, or with Delete on the closed box; marks it invalid", async () => {
        const { wrapper, value } = bound({ clearable: true, invalid: true }, ["srv-fjord-01"]);
        expect(combobox().getAttribute("aria-invalid")).toBe("true");
        document.querySelector<HTMLButtonElement>("[data-slot=multi-select-clear]")!.click();
        await flushPromises();
        expect(value.value).toEqual([]);
        expect(isOpen()).toBe(false);
        expect(document.querySelector("[data-slot=multi-select-clear]")).toBeNull();
        await wrapper.unmount();

        const second = bound({ clearable: true }, ["srv-fjord-01"]);
        key("Delete");
        await flushPromises();
        expect(second.value.value).toEqual([]);
    });

    it("filters the list from its search, which takes the focus", async () => {
        bound({ filter: true, filterPlaceholder: "Find a server" });
        await openList();
        const search = document.querySelector<HTMLInputElement>("[data-slot=multi-select-content] input[role=searchbox]")!;
        expect(search.placeholder).toBe("Find a server");
        search.value = "nord";
        search.dispatchEvent(new Event("input", { bubbles: true }));
        await flushPromises();
        expect(items().map(i => i.textContent?.trim())).toEqual(["srv-nordlys-01"]);
    });

    it("hides nothing focusable from assistive tech while the list is open (axe's aria-hidden-focus)", async () => {
        bound({ filter: true });
        await openList();
        const hidden = [...document.querySelectorAll<HTMLElement>("[aria-hidden=true]")];
        const tabbable = hidden.flatMap(el => [el, ...el.querySelectorAll<HTMLElement>("*")]).filter(el => el.tabIndex >= 0 && !(el as HTMLInputElement).disabled);
        expect(tabbable.map(el => el.outerHTML)).toEqual([]);
        // OpenVue's own check boxes (inputs) are not drawn: the row is the option.
        expect(document.querySelector("[data-slot=multi-select-item] input")?.closest(".hidden")).not.toBeNull();
    });

    it("Escape closes the open list only, marked handled; closed, it closes the dialog around", async () => {
        const dialogOpen = ref(true);
        mount(defineComponent(() => () =>
            h(Dialog, { "open": dialogOpen.value, "onUpdate:open": (v: boolean) => (dialogOpen.value = v) }, () =>
                h(DialogContent, null, () => [h(DialogTitle, null, () => "Patch servers"), h(MultiSelect, { options: OPTIONS, modelValue: [] })]),
            ),
        ), { attachTo: document.body });
        await flushPromises();
        await openList();
        expect(isOpen()).toBe(true);
        expect(key("Escape").defaultPrevented).toBe(true);
        await afterHide();
        expect(isOpen()).toBe(false);
        expect(dialogOpen.value).toBe(true);

        key("Escape");
        await flushPromises();
        expect(dialogOpen.value).toBe(false);
    });

    it("on a closed box with no dialog, leaves Escape to the app", () => {
        bound();
        expect(key("Escape").defaultPrevented).toBe(false);
    });
});
