import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Label } from ".";

// A form label: `for` ties it to its control, and a double click on it selects no text.

function mousedown (detail: number, prevented = false) {
    const event = new MouseEvent("mousedown", { detail, bubbles: true, cancelable: true });
    if (prevented) event.preventDefault();
    document.querySelector("label")!.dispatchEvent(event);
    return event;
}

describe("Label", () => {
    it("is a <label> tied to its control by `for`", () => {
        const w = mount(Label, { props: { for: "email" }, slots: { default: () => "Email" } });
        expect(w.element.tagName).toBe("LABEL");
        expect(w.attributes("for")).toBe("email");
        expect(w.text()).toBe("Email");
        expect(w.attributes("data-slot")).toBe("label");
    });

    it("works its control when pressed", () => {
        mount(defineComponent(() => () => h("div", [h("input", { id: "terms", type: "checkbox" }), h(Label, { for: "terms" }, () => "I accept")])), { attachTo: document.body });
        document.querySelector("label")!.click();
        expect(document.querySelector<HTMLInputElement>("#terms")!.checked).toBe(true);
    });

    it("selects no text on a double click, but leaves a single press alone", () => {
        mount(Label, { slots: { default: () => "Email" }, attachTo: document.body });
        expect(mousedown(1).defaultPrevented).toBe(false);
        expect(mousedown(2).defaultPrevented).toBe(true);
        expect(mousedown(3).defaultPrevented).toBe(true);
    });
});
