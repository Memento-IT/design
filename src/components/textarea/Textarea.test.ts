import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Textarea } from ".";

// The one <textarea> (OpenVue's, unstyled): v-model both ways, a null from an API shown as empty,
// a number as its digits, `invalid` as aria-invalid, and attributes on the field.

function bound (props: Record<string, unknown> = {}, initial: string | number | null = "") {
    const value = ref<string | number | null>(initial);
    const wrapper = mount(
        defineComponent(() => () => h(Textarea, { "modelValue": value.value, "onUpdate:modelValue": (v: string | number) => (value.value = v), ...props })),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const field = () => document.querySelector<HTMLTextAreaElement>("textarea")!;
async function type (text: string) {
    field().value = text;
    field().dispatchEvent(new Event("input"));
    await flushPromises();
}

describe("Textarea", () => {
    it("sets the model as you type, and shows the model when it changes", async () => {
        const { value } = bound();
        await type("Ring kunden tilbake");
        expect(value.value).toBe("Ring kunden tilbake");

        value.value = "Ferdig";
        await flushPromises();
        expect(field().value).toBe("Ferdig");
    });

    it("shows null as empty, never the text null, and a number as its digits", async () => {
        const { value } = bound({}, null);
        expect(field().value).toBe("");
        value.value = 42;
        await flushPromises();
        expect(field().value).toBe("42");
        value.value = null;
        await flushPromises();
        expect(field().value).toBe("");
    });

    it("marks the field invalid", async () => {
        const { wrapper } = bound();
        expect(field().hasAttribute("aria-invalid")).toBe(false);
        wrapper.unmount();
        bound({ invalid: true });
        expect(field().getAttribute("aria-invalid")).toBe("true");
    });

    it("puts attributes on the <textarea>", () => {
        bound({ "id": "note", "name": "note", "placeholder": "A note", "rows": 4, "disabled": true, "aria-describedby": "note-help" });
        expect(field().id).toBe("note");
        expect(field().name).toBe("note");
        expect(field().placeholder).toBe("A note");
        expect(field().getAttribute("rows")).toBe("4");
        expect(field().disabled).toBe(true);
        expect(field().getAttribute("aria-describedby")).toBe("note-help");
        expect(field().dataset["slot"]).toBe("textarea");
    });

    it("keeps its own text unbound, from defaultValue", async () => {
        const wrapper = mount(Textarea, { props: { defaultValue: "Draft" }, attachTo: document.body });
        expect(field().value).toBe("Draft");
        await type("Draft, longer");
        expect(field().value).toBe("Draft, longer");
        expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["Draft, longer"]);
    });
});
