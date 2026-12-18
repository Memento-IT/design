import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Checkbox } from ".";
import { Label } from "../label";

// What the wrapper adds to OpenVue's Checkbox: a box that follows v-model (true, false or
// indeterminate) both ways, puts the native input back when a parent turns a change down, and
// carries invalid, required, name and value on the native input.

type State = boolean | "indeterminate" | null;

function bound (props: Record<string, unknown> = {}, initial: State = false, accept: (v: boolean) => boolean = () => true) {
    const value = ref<State>(initial);
    const emitted: boolean[] = [];
    const wrapper = mount(
        defineComponent(() => () => h(Checkbox, {
            "modelValue": value.value,
            "onUpdate:modelValue": (v: boolean) => {
                emitted.push(v);
                if (accept(v)) value.value = v;
            },
            ...props,
        })),
        { attachTo: document.body },
    );
    return { wrapper, value, emitted };
}
const input = () => document.querySelector<HTMLInputElement>("input[type=checkbox]")!;
const box = () => document.querySelector<HTMLElement>("[data-slot=checkbox]")!;
const indicator = () => document.querySelector<HTMLElement>("[data-slot=checkbox-indicator]");
async function press () {
    input().click();
    await flushPromises();
}

describe("Checkbox", () => {
    it("is a native checkbox input, unticked and with no indicator to start", () => {
        bound();
        expect(input().getAttribute("role")).toBe("checkbox");
        expect(input().getAttribute("aria-checked")).toBe("false");
        expect(input().checked).toBe(false);
        expect(box().dataset["state"]).toBe("unchecked");
        expect(indicator()).toBeNull();
    });

    it("ticks and unticks through v-model, both ways", async () => {
        const { value } = bound();
        await press();
        expect(value.value).toBe(true);
        expect(input().checked).toBe(true);
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(box().dataset["state"]).toBe("checked");
        expect(indicator()?.dataset["state"]).toBe("checked");

        await press();
        expect(value.value).toBe(false);
        expect(input().checked).toBe(false);
        expect(indicator()).toBeNull();

        value.value = true;
        await flushPromises();
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(box().dataset["state"]).toBe("checked");
    });

    it("shows indeterminate as mixed, a dash on a filled box, and a press turns it on", async () => {
        const { value, wrapper } = bound({}, "indeterminate");
        await flushPromises();
        expect(input().getAttribute("aria-checked")).toBe("mixed");
        expect(input().indeterminate).toBe(true);
        expect(box().dataset["state"]).toBe("indeterminate");
        expect(indicator()?.dataset["state"]).toBe("indeterminate");
        // The dash (lucide's Minus), not the tick.
        expect(indicator()!.querySelector(".lucide-minus-icon, .lucide-minus")).not.toBeNull();
        expect(indicator()!.querySelector(".lucide-check-icon, .lucide-check")).toBeNull();
        expect(wrapper.html()).not.toContain("lucide-check");

        await press();
        expect(value.value).toBe(true);
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(input().indeterminate).toBe(false);
        expect(indicator()!.querySelector(".lucide-check-icon, .lucide-check")).not.toBeNull();
    });

    it("puts the native input back when the parent turns the change down", async () => {
        const { value, emitted } = bound({}, false, () => false);
        await press();
        expect(emitted).toEqual([true]);
        expect(value.value).toBe(false);
        expect(input().checked).toBe(false);
        expect(input().getAttribute("aria-checked")).toBe("false");
        expect(box().dataset["state"]).toBe("unchecked");
    });

    it("puts an indeterminate box back to its dash when the parent turns the change down", async () => {
        bound({}, "indeterminate", () => false);
        await flushPromises();
        await press();
        expect(input().checked).toBe(false);
        expect(input().indeterminate).toBe(true);
        expect(input().getAttribute("aria-checked")).toBe("mixed");
    });

    it("marks the native input invalid and required", async () => {
        const { wrapper } = bound();
        expect(input().hasAttribute("aria-invalid")).toBe(false);
        expect(input().required).toBe(false);
        wrapper.unmount();
        bound({ invalid: true, required: true });
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(input().required).toBe(true);
        expect(input().getAttribute("aria-required")).toBe("true");
    });

    it("submits its name and value with a form, `on` by default", async () => {
        const { wrapper } = bound({ name: "notify" }, true);
        expect(input().name).toBe("notify");
        expect(input().value).toBe("on");
        wrapper.unmount();
        mount(defineComponent(() => () => h("form", [h(Checkbox, { name: "plan", value: "pro", defaultValue: true })])), { attachTo: document.body });
        await flushPromises();
        expect([...new FormData(document.querySelector("form")!).entries()]).toEqual([["plan", "pro"]]);
    });

    it("cannot be pressed when disabled, and marks its box for the label beside it", async () => {
        const { value } = bound({ disabled: true });
        expect(input().disabled).toBe(true);
        expect(box().hasAttribute("data-disabled")).toBe(true);
        await press();
        expect(value.value).toBe(false);
    });

    it("puts the id and other attributes on the native input, so a Label ticks it", async () => {
        const { value } = bound({ "id": "terms", "data-testid": "terms-box", "aria-describedby": "terms-help" });
        mount(Label, { props: { for: "terms" }, slots: { default: () => "I accept" }, attachTo: document.body });
        expect(input().id).toBe("terms");
        expect(input().dataset["testid"]).toBe("terms-box");
        expect(input().getAttribute("aria-describedby")).toBe("terms-help");
        expect(box().dataset["testid"]).toBeUndefined();
        document.querySelector<HTMLLabelElement>("label[for=terms]")!.click();
        await flushPromises();
        expect(value.value).toBe(true);
    });

    it("keeps its own state unbound, from defaultValue", async () => {
        mount(Checkbox, { props: { defaultValue: true }, attachTo: document.body });
        await flushPromises();
        expect(box().dataset["state"]).toBe("checked");
        await press();
        expect(box().dataset["state"]).toBe("unchecked");
        expect(input().getAttribute("aria-checked")).toBe("false");
    });
});
