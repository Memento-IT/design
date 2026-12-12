import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { Input } from ".";
import { Textarea } from "../textarea";

// A nullable field from an API binds straight to the field: null is empty, never the text "null".
describe("Input and Textarea", () => {
    for (const [name, component, tag] of [["Input", Input, "input"], ["Textarea", Textarea, "textarea"]] as const) {
        it(`${name} shows null as empty and marks invalid with aria-invalid`, async () => {
            const wrapper = mount(component, { props: { modelValue: null } });
            const field = wrapper.find<HTMLInputElement | HTMLTextAreaElement>(tag).element;
            expect(field.value).toBe("");
            expect(field.getAttribute("aria-invalid")).toBeNull();

            await wrapper.setProps({ modelValue: "Fjord Logistikk AS", invalid: true });
            expect(field.value).toBe("Fjord Logistikk AS");
            expect(field.getAttribute("aria-invalid")).toBe("true");
        });
    }
});
