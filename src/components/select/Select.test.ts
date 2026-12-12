import { config, flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Select } from ".";

const OPTIONS = [{ value: "srv-01", label: "srv-01" }, { value: "srv-02", label: "srv-02" }];

function bound (props: Record<string, unknown> = {}, initial: string | null = "srv-01") {
    const value = ref<string | null>(initial);
    const wrapper = mount(
        defineComponent(() => () => h(Select, { "options": OPTIONS, "modelValue": value.value, "onUpdate:modelValue": (v: unknown) => (value.value = v as string | null), ...props })),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const combobox = () => document.querySelector<HTMLElement>("[role=combobox]")!;
const clear = () => document.querySelector<HTMLButtonElement>("[data-slot=select-clear]");

describe("Select", () => {
    it("marks the combobox invalid", () => {
        bound({ invalid: true });
        expect(combobox().getAttribute("aria-invalid")).toBe("true");
    });

    it("has no clear button unless clearable, and none while nothing is picked", async () => {
        const { wrapper } = bound();
        expect(clear()).toBeNull();
        wrapper.unmount();
        bound({ clearable: true }, null);
        expect(clear()).toBeNull();
    });

    it("empties a clearable select from its ✕, without opening the list", async () => {
        const { value } = bound({ clearable: true });
        expect(clear()?.getAttribute("aria-label")).toBe("Clear");
        expect(clear()?.tabIndex).toBe(-1);
        clear()!.click();
        await flushPromises();
        expect(value.value).toBeNull();
        expect(combobox().getAttribute("aria-expanded")).not.toBe("true");
        expect(clear()).toBeNull();
    });

    it("empties a clearable select with Delete or Backspace on the closed box", async () => {
        for (const key of ["Delete", "Backspace"]) {
            const { wrapper, value } = bound({ clearable: true });
            combobox().dispatchEvent(new KeyboardEvent("keydown", { key, code: key, bubbles: true, cancelable: true }));
            await flushPromises();
            expect(value.value).toBeNull();
            wrapper.unmount();
        }
        // Not clearable: the keys do nothing.
        const { value } = bound();
        combobox().dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", code: "Delete", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(value.value).toBe("srv-01");
    });

    it("names the ✕ from the app's OpenVue locale, or the clearLabel prop", async () => {
        // This mount's app speaks French: OpenVue merges the locale given into its defaults.
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { clear: "Effacer" } }] : p));
        const wrapper = mount(Select, { props: { options: OPTIONS, modelValue: "srv-01", clearable: true }, attachTo: document.body });
        config.global.plugins = plugins;
        expect(clear()?.getAttribute("aria-label")).toBe("Effacer");
        await wrapper.setProps({ clearLabel: "Tout effacer" });
        expect(clear()?.getAttribute("aria-label")).toBe("Tout effacer");
    });
});
