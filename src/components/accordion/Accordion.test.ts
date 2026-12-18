import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionValue } from ".";

const items = () =>
    ["backup", "licences", "laptops"].map(v =>
        h(AccordionItem, { value: v, disabled: v === "laptops" }, () => [h(AccordionTrigger, null, () => v), h(AccordionContent, null, () => `About ${v}`)]),
    );
const triggers = () => [...document.querySelectorAll<HTMLButtonElement>('[data-slot="accordion-trigger"]')];
const contents = () => [...document.querySelectorAll<HTMLElement>('[data-slot="accordion-content"]')];
const isOpen = (el: HTMLElement) => el.style.display !== "none" && !el.hasAttribute("inert");

describe("Accordion", () => {
    it("opens one item at a time; its trigger is a button in an h3 with aria-expanded and aria-controls", async () => {
        const value = ref<AccordionValue | AccordionValue[] | null>(null);
        mount(
            defineComponent(() => () => h(Accordion, { "modelValue": value.value, "onUpdate:modelValue": (v: AccordionValue | AccordionValue[] | null) => (value.value = v) }, items)),
            { attachTo: document.body },
        );
        const [backup, licences] = triggers();
        expect(backup!.parentElement!.tagName).toBe("H3");
        expect(backup!.getAttribute("aria-expanded")).toBe("false");
        expect(backup!.getAttribute("aria-controls")).toBe(contents()[0]!.id);
        expect(contents()[0]!.getAttribute("role")).toBe("region");
        expect(contents().some(isOpen)).toBe(false);

        backup!.click();
        await nextTick();
        expect(value.value).toBe("backup");
        expect(backup!.getAttribute("aria-expanded")).toBe("true");
        expect(isOpen(contents()[0]!)).toBe(true);

        licences!.click();
        await nextTick();
        expect(value.value).toBe("licences");
        expect(backup!.getAttribute("aria-expanded")).toBe("false");
        expect(isOpen(contents()[0]!)).toBe(false);
        expect(contents()[0]!.hasAttribute("inert")).toBe(true);
        expect(isOpen(contents()[1]!)).toBe(true);

        licences!.click();
        await nextTick();
        expect(value.value).toBeNull();

        value.value = "backup";
        await nextTick();
        expect(backup!.getAttribute("aria-expanded")).toBe("true");
    });

    it("multiple keeps several open, and leaves the caller's array alone", async () => {
        const start: AccordionValue[] = ["backup"];
        const value = ref<AccordionValue | AccordionValue[] | null>(start);
        mount(
            defineComponent(() => () =>
                h(Accordion, { "multiple": true, "modelValue": value.value, "onUpdate:modelValue": (v: AccordionValue | AccordionValue[] | null) => (value.value = v) }, items),
            ),
            { attachTo: document.body },
        );
        triggers()[1]!.click();
        await nextTick();
        expect(value.value).toEqual(["backup", "licences"]);
        expect(start).toEqual(["backup"]);
        expect(contents().filter(isOpen)).toHaveLength(2);
        triggers()[0]!.click();
        await nextTick();
        expect(value.value).toEqual(["licences"]);
    });

    it("keeps its own state from default-value; a disabled item does not open; level sets the heading", async () => {
        mount(
            () =>
                h(Accordion, { defaultValue: "licences" }, () => [
                    ...items(),
                    h(AccordionItem, { value: "x" }, () => [h(AccordionTrigger, { level: 2 }, () => "x"), h(AccordionContent, null, () => "x")]),
                ]),
            { attachTo: document.body },
        );
        expect(triggers()[1]!.getAttribute("aria-expanded")).toBe("true");
        const laptops = triggers()[2]!;
        expect(laptops.disabled).toBe(true);
        expect(triggers()[3]!.parentElement!.tagName).toBe("H2");
        triggers()[0]!.click();
        await nextTick();
        expect(triggers()[0]!.getAttribute("aria-expanded")).toBe("true");
        expect(triggers()[1]!.getAttribute("aria-expanded")).toBe("false");
        expect(document.querySelector('[data-slot="accordion"]')?.classList.contains("rows")).toBe(true);
    });
});
