import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { SearchInput } from ".";

// What SearchInput adds to an input: a ✕ while there is text that empties it and gives the focus
// back, Escape that empties a field with text and goes through on an empty one, its attributes on
// the <input>.

function render (props: Record<string, unknown> = {}, start = "fjord") {
    const value = ref(start);
    const onClear = vi.fn();
    const wrapper = mount(defineComponent(() => () => h(SearchInput, {
        "aria-label": "Search servers",
        "modelValue": value.value,
        "onUpdate:modelValue": (v: string) => (value.value = v),
        onClear,
        ...props,
    })), { attachTo: document.body });
    return { wrapper, value, onClear };
}
const input = () => document.querySelector<HTMLInputElement>("input")!;
const clearButton = () => document.querySelector<HTMLButtonElement>("[data-slot=search-input-clear]");

describe("SearchInput", () => {
    it("is a search field, its attributes on the <input> and its class on the box", () => {
        render({ id: "q", name: "q", class: "w-64" });
        expect(input().type).toBe("search");
        expect(input().getAttribute("enterkeyhint")).toBe("search");
        expect(input().id).toBe("q");
        expect(input().name).toBe("q");
        expect(input().getAttribute("aria-label")).toBe("Search servers");
        expect(input().value).toBe("fjord");
        expect(document.querySelector("[data-slot=search-input]")!.className).toContain("w-64");
        expect(input().className).not.toContain("w-64");
    });

    it("binds both ways", async () => {
        const { value } = render();
        input().value = "fs01";
        input().dispatchEvent(new Event("input"));
        await flushPromises();
        expect(value.value).toBe("fs01");
        value.value = "backup";
        await flushPromises();
        expect(input().value).toBe("backup");
    });

    it("shows a named ✕ while there is text, which empties the field and gives the focus back", async () => {
        const { value, onClear } = render();
        expect(clearButton()!.getAttribute("aria-label")).toBe("Clear");
        expect(clearButton()!.type).toBe("button");
        clearButton()!.focus();
        clearButton()!.click();
        await flushPromises();
        expect(value.value).toBe("");
        expect(onClear).toHaveBeenCalledOnce();
        expect(document.activeElement).toBe(input());
        expect(clearButton()).toBeNull();
    });

    it("names the ✕ from a prop", () => {
        render({ clearLabel: "Tøm søket" });
        expect(clearButton()!.getAttribute("aria-label")).toBe("Tøm søket");
    });

    it("empties a field with text on Escape and stops it there", async () => {
        const { value, onClear } = render();
        const outside = vi.fn();
        document.body.addEventListener("keydown", outside);
        const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        input().dispatchEvent(event);
        await flushPromises();
        expect(value.value).toBe("");
        expect(onClear).toHaveBeenCalledOnce();
        expect(event.defaultPrevented).toBe(true);
        expect(outside).not.toHaveBeenCalled();
        document.body.removeEventListener("keydown", outside);
    });

    it("lets Escape through on an empty field, so a dialog around it closes", async () => {
        const { onClear } = render({}, "");
        const outside = vi.fn();
        document.body.addEventListener("keydown", outside);
        input().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(outside).toHaveBeenCalledOnce();
        expect(onClear).not.toHaveBeenCalled();
        document.body.removeEventListener("keydown", outside);
    });

    it("shows a spinner in place of the ✕ while loading, and marks invalid", () => {
        render({ loading: true, invalid: true });
        expect(clearButton()).toBeNull();
        expect(document.querySelector("[data-slot=search-input-spinner]")!.getAttribute("aria-hidden")).toBe("true");
        expect(input().getAttribute("aria-invalid")).toBe("true");
    });

    it("keeps its own value when unbound", async () => {
        mount(SearchInput, { props: { defaultValue: "laptop" }, attachTo: document.body });
        expect(input().value).toBe("laptop");
        clearButton()!.click();
        await flushPromises();
        expect(input().value).toBe("");
    });
});
