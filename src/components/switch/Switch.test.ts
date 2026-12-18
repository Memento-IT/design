import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Switch } from ".";
import { Label } from "../label";

// What the wrapper adds to OpenVue's ToggleSwitch: a switch that follows v-model both ways, puts
// the native input back when a parent turns a change down, and carries invalid, required, name and
// value on the native input.

function bound (props: Record<string, unknown> = {}, initial: boolean | null = false, accept: (v: boolean) => boolean = () => true) {
    const value = ref<boolean | null>(initial);
    const emitted: boolean[] = [];
    const wrapper = mount(
        defineComponent(() => () => h(Switch, {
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
const input = () => document.querySelector<HTMLInputElement>("input")!;
const root = () => document.querySelector<HTMLElement>("[data-slot=switch]")!;
const thumb = () => document.querySelector<HTMLElement>("[data-slot=switch-thumb]")!;
async function press () {
    input().click();
    await flushPromises();
}

describe("Switch", () => {
    it("is a native input with OpenVue's switch role, off to start", () => {
        bound();
        expect(input().getAttribute("role")).toBe("switch");
        expect(input().getAttribute("aria-checked")).toBe("false");
        expect(input().checked).toBe(false);
        expect(root().dataset["state"]).toBe("unchecked");
        expect(thumb().dataset["state"]).toBe("unchecked");
    });

    it("turns on and off through v-model, both ways", async () => {
        const { value } = bound();
        await press();
        expect(value.value).toBe(true);
        expect(input().checked).toBe(true);
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(root().dataset["state"]).toBe("checked");
        expect(thumb().dataset["state"]).toBe("checked");

        await press();
        expect(value.value).toBe(false);
        expect(root().dataset["state"]).toBe("unchecked");

        value.value = true;
        await flushPromises();
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(root().dataset["state"]).toBe("checked");
    });

    it("puts the native input back when the parent turns the change down", async () => {
        const { value, emitted } = bound({}, true, () => false);
        await press();
        expect(emitted).toEqual([false]);
        expect(value.value).toBe(true);
        expect(input().checked).toBe(true);
        expect(input().getAttribute("aria-checked")).toBe("true");
        expect(root().dataset["state"]).toBe("checked");
    });

    it("marks the native input invalid and required", async () => {
        const { wrapper } = bound();
        expect(input().hasAttribute("aria-invalid")).toBe(false);
        expect(input().required).toBe(false);
        wrapper.unmount();
        bound({ invalid: true, required: true });
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(input().required).toBe(true);
    });

    it("cannot be pressed when disabled, and marks its root for the label beside it", async () => {
        const { value } = bound({ disabled: true });
        expect(input().disabled).toBe(true);
        expect(root().hasAttribute("data-disabled")).toBe(true);
        await press();
        expect(value.value).toBe(false);
    });

    it("submits its name and value with a form, `on` by default", async () => {
        mount(defineComponent(() => () => h("form", [
            h(Switch, { name: "alerts", defaultValue: true }),
            h(Switch, { name: "digest", value: "weekly", defaultValue: true }),
            h(Switch, { name: "off" }),
        ])), { attachTo: document.body });
        await flushPromises();
        expect([...new FormData(document.querySelector("form")!).entries()]).toEqual([["alerts", "on"], ["digest", "weekly"]]);
    });

    it("puts the id and other attributes on the native input, so a Label flips it", async () => {
        const { value } = bound({ "id": "alerts", "aria-describedby": "alerts-help" });
        mount(Label, { props: { for: "alerts" }, slots: { default: () => "Alerts" }, attachTo: document.body });
        expect(input().id).toBe("alerts");
        expect(input().getAttribute("aria-describedby")).toBe("alerts-help");
        document.querySelector<HTMLLabelElement>("label[for=alerts]")!.click();
        await flushPromises();
        expect(value.value).toBe(true);
    });

    it("keeps its own state unbound, from defaultValue", async () => {
        mount(Switch, { props: { defaultValue: true }, attachTo: document.body });
        await flushPromises();
        expect(root().dataset["state"]).toBe("checked");
        await press();
        expect(root().dataset["state"]).toBe("unchecked");
        expect(input().getAttribute("aria-checked")).toBe("false");
    });
});
