import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { RadioGroup, type RadioOption } from ".";

// What the wrapper adds to OpenVue's radios: native radio inputs under one name (the browser's
// keyboard and form value), a named radiogroup, v-model both ways, disabled and invalid states,
// descriptions read as descriptions.

const SCHEDULES: RadioOption[] = [
    { value: "daily", label: "Daily", description: "Every night at 02:00." },
    { value: "weekly", label: "Weekly", description: "Sunday night at 02:00." },
    { value: "monthly", label: "Monthly", disabled: true },
];

function render (props: Record<string, unknown> = {}, slots = {}) {
    const value = ref<string | undefined>("daily");
    const wrapper = mount(defineComponent(() => () => h(RadioGroup<string>, {
        "options": SCHEDULES,
        "aria-label": "Backup schedule",
        "modelValue": value.value,
        "onUpdate:modelValue": (v: string) => (value.value = v),
        ...props,
    }, slots)), { attachTo: document.body });
    return { wrapper, value };
}
const group = () => document.querySelector<HTMLElement>("[role=radiogroup]")!;
const inputs = () => [...document.querySelectorAll<HTMLInputElement>("input[type=radio]")];
const checked = () => inputs().filter(i => i.checked).map(i => i.value);
async function pick (index: number) {
    const input = inputs()[index]!;
    input.checked = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await flushPromises();
}

describe("RadioGroup", () => {
    it("is a named radio group of native radios sharing one name", async () => {
        render({ name: "schedule" });
        await flushPromises();
        expect(group().getAttribute("aria-label")).toBe("Backup schedule");
        expect(inputs().map(i => i.value)).toEqual(["daily", "weekly", "monthly"]);
        expect(inputs().every(i => i.name === "schedule")).toBe(true);
        expect(checked()).toEqual(["daily"]);
        expect(document.querySelectorAll("label[data-slot=radio-group-item]")).toHaveLength(3);
    });

    it("makes a name when none is given, the same for every input", async () => {
        render();
        await flushPromises();
        const names = new Set(inputs().map(i => i.name));
        expect(names.size).toBe(1);
        expect([...names][0]).toBeTruthy();
    });

    it("reads a description as the radio's description, not its name", async () => {
        render();
        await flushPromises();
        const describedBy = inputs()[0]!.getAttribute("aria-describedby")!;
        const description = document.getElementById(describedBy)!;
        expect(description.textContent).toBe("Every night at 02:00.");
        expect(description.getAttribute("aria-hidden")).toBe("true");
        expect(inputs()[2]!.hasAttribute("aria-describedby")).toBe(false);
    });

    it("picks on a change (a click, the arrow keys), both ways through v-model", async () => {
        const { value } = render();
        await flushPromises();
        await pick(1);
        expect(value.value).toBe("weekly");
        expect(checked()).toEqual(["weekly"]);
        expect(document.querySelectorAll("[data-state=checked][data-slot=radio-group-item]")).toHaveLength(1);
        value.value = "daily";
        await flushPromises();
        expect(checked()).toEqual(["daily"]);
    });

    it("picks when its row is clicked", async () => {
        const { value } = render();
        await flushPromises();
        document.querySelectorAll<HTMLElement>("[data-slot=radio-group-item]")[1]!.click();
        await flushPromises();
        expect(value.value).toBe("weekly");
    });

    it("puts the inputs back when the parent turns a change down", async () => {
        const value = ref("daily");
        mount(defineComponent(() => () => h(RadioGroup<string>, { "options": SCHEDULES, "modelValue": value.value, "onUpdate:modelValue": () => {} })), { attachTo: document.body });
        await flushPromises();
        await pick(1);
        await flushPromises();
        expect(checked()).toEqual(["daily"]);
    });

    it("keeps its own value when unbound", async () => {
        mount(RadioGroup<string>, { props: { options: SCHEDULES, defaultValue: "weekly" }, attachTo: document.body });
        await flushPromises();
        expect(checked()).toEqual(["weekly"]);
        await pick(0);
        expect(checked()).toEqual(["daily"]);
    });

    it("disables an option, or the whole group", async () => {
        const { wrapper } = render();
        await flushPromises();
        expect(inputs().map(i => i.disabled)).toEqual([false, false, true]);
        expect(group().hasAttribute("aria-disabled")).toBe(false);
        wrapper.unmount();
        render({ disabled: true });
        await flushPromises();
        expect(inputs().every(i => i.disabled)).toBe(true);
        expect(group().getAttribute("aria-disabled")).toBe("true");
    });

    it("marks an invalid, required group, and every input required", async () => {
        render({ invalid: true, required: true });
        await flushPromises();
        expect(group().getAttribute("aria-invalid")).toBe("true");
        expect(group().getAttribute("aria-required")).toBe("true");
        expect(group().hasAttribute("data-invalid")).toBe(true);
        expect(inputs().every(i => i.required)).toBe(true);
    });

    it("lays out in a row when horizontal", async () => {
        render({ orientation: "horizontal" });
        await flushPromises();
        expect(group().getAttribute("data-orientation")).toBe("horizontal");
        expect(group().className).toContain("flex-wrap");
    });

    it("draws an option from #option", async () => {
        render({}, { option: ({ option, checked: on }: { option: RadioOption; checked: boolean }) => h("span", { class: "custom" }, `${option.label}${on ? " ✓" : ""}`) });
        await flushPromises();
        expect([...document.querySelectorAll(".custom")].map(e => e.textContent)).toEqual(["Daily ✓", "Weekly", "Monthly"]);
        expect(inputs()[0]!.hasAttribute("aria-describedby")).toBe(false);
    });
});
