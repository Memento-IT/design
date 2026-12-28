import { mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Field } from ".";
import { Input } from "../input";
import { RadioGroup } from "../radio-group";

// What Field adds: the label tied to the control, the hint and the error tied by id, and the
// error marking the control invalid through the slot.

function render (props: Record<string, unknown> = {}) {
    const value = ref("srv-fjord-01");
    return mount(defineComponent(() => () => h(Field, { id: "hostname", label: "Server name", ...props }, {
        default: ({ id, describedBy, invalid, required }: { id: string; describedBy?: string; invalid: boolean; required: boolean }) =>
            h(Input, { id, "aria-describedby": describedBy, invalid, required, "modelValue": value.value, "onUpdate:modelValue": (v: string | number) => (value.value = String(v)) }),
    })), { attachTo: document.body });
}
const input = () => document.querySelector<HTMLInputElement>("input")!;

describe("Field", () => {
    it("names the control by its label and describes it by its hint", () => {
        render({ hint: "Lower case, no spaces." });
        const label = document.querySelector("label")!;
        expect(label.getAttribute("for")).toBe("hostname");
        expect(label.id).toBe("hostname-label");
        expect(input().id).toBe("hostname");
        expect(input().getAttribute("aria-describedby")).toBe("hostname-hint");
        expect(document.getElementById("hostname-hint")!.textContent!.trim()).toBe("Lower case, no spaces.");
        expect(input().getAttribute("aria-invalid")).toBeNull();
    });

    it("leaves aria-describedby off when there is neither hint nor error", () => {
        render();
        expect(input().hasAttribute("aria-describedby")).toBe(false);
    });

    it("ties an error to the control after the hint and marks it invalid, without a live region", () => {
        render({ hint: "Lower case, no spaces.", error: "A server is already called that." });
        expect(input().getAttribute("aria-describedby")).toBe("hostname-hint hostname-error");
        expect(input().getAttribute("aria-invalid")).toBe("true");
        const error = document.getElementById("hostname-error")!;
        expect(error.textContent!.trim()).toBe("A server is already called that.");
        expect(error.hasAttribute("role")).toBe(false);
        expect(document.querySelector("[data-slot=field]")!.hasAttribute("data-invalid")).toBe(true);
    });

    it("puts the hint under the control, so fields in a row keep their controls level", () => {
        render({ hint: "Lower case, no spaces.", error: "A server is already called that." });
        const slots = [...document.querySelector("[data-slot=field-control]")!.children].map(el => el.id);
        expect(slots).toEqual(["hostname", "hostname-hint", "hostname-error"]);
    });

    it("keeps the hint with the label in a settings row", () => {
        render({ hint: "Lower case, no spaces.", orientation: "horizontal" });
        const hint = document.getElementById("hostname-hint")!;
        expect(hint.previousElementSibling!.id).toBe("hostname-label");
        expect(hint.closest("[data-slot=field-control]")).toBeNull();
    });

    it("marks a required field quietly, in the label, and hands required to the control", () => {
        render({ required: true });
        expect(document.querySelector("label")!.textContent).toMatch(/Server name\s*required/);
        expect(input().required).toBe(true);
    });

    it("takes the required word from a prop or the app's locale", () => {
        render({ required: true, requiredLabel: "påkrevd" });
        expect(document.querySelector("[data-slot=field-required]")!.textContent).toBe("påkrevd");
    });

    it("is a container of two columns when horizontal", () => {
        render({ orientation: "horizontal" });
        const root = document.querySelector("[data-slot=field]")!;
        expect(root.getAttribute("data-orientation")).toBe("horizontal");
        expect(root.classList.contains("@container")).toBe(true);
        expect(root.firstElementChild!.className).toContain("@xl:grid-cols-");
    });

    it("gives a radio group its name through labelId", () => {
        mount(defineComponent(() => () => h(Field, { id: "schedule", label: "Backup schedule", error: "Pick a schedule." }, {
            default: ({ labelId, describedBy, invalid }: { labelId: string; describedBy?: string; invalid: boolean }) =>
                h(RadioGroup<string>, { "aria-labelledby": labelId, "aria-describedby": describedBy, invalid, "options": [{ value: "daily", label: "Daily" }] }),
        })), { attachTo: document.body });
        const group = document.querySelector("[role=radiogroup]")!;
        expect(group.getAttribute("aria-labelledby")).toBe("schedule-label");
        expect(document.getElementById("schedule-label")!.textContent!.trim()).toBe("Backup schedule");
        expect(group.getAttribute("aria-describedby")).toBe("schedule-error");
        expect(group.getAttribute("aria-invalid")).toBe("true");
    });
});
