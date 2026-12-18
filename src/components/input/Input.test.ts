import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { h } from "vue";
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

describe("Input's leading mark", () => {
    it("draws the mark at the start, decorative, and keeps every attribute on the input", () => {
        const w = mount(Input, {
            attrs: { "id": "login-user", "aria-describedby": "login-user-error", "autocomplete": "username" },
            slots: { leading: () => h("svg", { "data-test": "mark" }) },
        });
        expect(w.find("[data-slot=input-group]").exists()).toBe(true);
        expect(w.find("[data-slot=input-leading]").attributes("aria-hidden")).toBe("true");
        const input = w.find("input");
        expect(input.attributes("id")).toBe("login-user");
        expect(input.attributes("aria-describedby")).toBe("login-user-error");
        expect(input.attributes("autocomplete")).toBe("username");
        expect(input.classes()).toContain("pl-9");
        expect(w.find("[data-slot=input-group]").attributes("id")).toBeUndefined();
    });

    it("is the input alone without one, its attributes on it", () => {
        const w = mount(Input, { attrs: { id: "plain" } });
        expect(w.element.tagName).toBe("INPUT");
        expect(w.attributes("id")).toBe("plain");
    });
});
