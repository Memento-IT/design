import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { NativeSelect } from ".";

// The browser's own <select>, drawn like Input: v-model and every attribute on the <select>, the
// class on the wrapper.

const OPTIONS = () => [h("option", { value: "" }, "All"), h("option", { value: "open" }, "Open"), h("option", { value: "closed" }, "Closed")];

function bound (props: Record<string, unknown> = {}, initial: string | null = "open") {
    const value = ref<string | number | null | undefined>(initial);
    const wrapper = mount(
        defineComponent(() => () => h(NativeSelect, { "modelValue": value.value, "onUpdate:modelValue": (v: string | number | null | undefined) => (value.value = v), ...props }, OPTIONS)),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const select = () => document.querySelector<HTMLSelectElement>("select")!;

describe("NativeSelect", () => {
    it("shows the bound value and sets it on a change, both ways", async () => {
        const { value } = bound();
        expect(select().value).toBe("open");
        select().value = "closed";
        select().dispatchEvent(new Event("change"));
        await flushPromises();
        expect(value.value).toBe("closed");

        value.value = "";
        await flushPromises();
        expect(select().value).toBe("");
        expect(select().selectedOptions[0]?.textContent).toBe("All");
    });

    it("marks the select invalid", async () => {
        const { wrapper } = bound();
        expect(select().hasAttribute("aria-invalid")).toBe(false);
        wrapper.unmount();
        bound({ invalid: true });
        expect(select().getAttribute("aria-invalid")).toBe("true");
    });

    it("marks its size, default unless sm", async () => {
        const { wrapper } = bound();
        expect(select().dataset["size"]).toBe("default");
        wrapper.unmount();
        bound({ size: "sm" });
        expect(select().dataset["size"]).toBe("sm");
    });

    it("puts attributes on the <select> and the class on the wrapper, with the chevron hidden", () => {
        bound({ "id": "state", "name": "state", "aria-label": "State", "disabled": true, "required": true, "class": "w-40" });
        expect(select().id).toBe("state");
        expect(select().name).toBe("state");
        expect(select().getAttribute("aria-label")).toBe("State");
        expect(select().disabled).toBe(true);
        expect(select().required).toBe(true);
        expect(select().classList.contains("w-40")).toBe(false);
        const wrapper = document.querySelector<HTMLElement>("[data-slot=native-select-wrapper]")!;
        expect(wrapper.classList.contains("w-40")).toBe(true);
        expect(wrapper.hasAttribute("id")).toBe(false);
        expect(wrapper.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    });

    it("submits its value with a form", async () => {
        mount(defineComponent(() => () => h("form", [h(NativeSelect, { name: "state", modelValue: "closed" }, OPTIONS)])), { attachTo: document.body });
        await flushPromises();
        expect([...new FormData(document.querySelector("form")!).entries()]).toEqual([["state", "closed"]]);
    });
});
