import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { SegmentedControl, type SegmentedOption } from ".";

// What the wrapper adds to OpenVue's SelectButton: a radio group's semantics and keyboard (one Tab
// stop, arrows that move and pick), always one picked, v-model both ways and unbound use.

const PERIODS: SegmentedOption[] = [
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "quarter", label: "Quarter", disabled: true },
    { value: "year", label: "Year" },
];

function render (props: Record<string, unknown> = {}, slots = {}) {
    const value = ref<string | null | undefined>("month");
    const wrapper = mount(
        defineComponent(() => () => h(SegmentedControl<string>, {
            "options": PERIODS,
            "aria-label": "Period",
            "modelValue": value.value,
            "onUpdate:modelValue": (v: string | null) => (value.value = v),
            ...props,
        }, slots)),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const group = () => document.querySelector<HTMLElement>("[role=radiogroup]")!;
const radios = () => [...document.querySelectorAll<HTMLElement>("[role=radio]")];
const checked = () => radios().filter(r => r.getAttribute("aria-checked") === "true").map(r => r.textContent?.trim());
const stops = () => radios().filter(r => r.tabIndex === 0).map(r => r.textContent?.trim());
async function press (key: string) {
    (document.activeElement as HTMLElement).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await flushPromises();
}

describe("SegmentedControl", () => {
    it("is a named radio group of radios, with one Tab stop on the picked option", async () => {
        render();
        await flushPromises();
        expect(group().getAttribute("aria-label")).toBe("Period");
        expect(radios().map(r => r.textContent?.trim())).toEqual(["Week", "Month", "Quarter", "Year"]);
        expect(radios().every(r => !r.hasAttribute("aria-pressed"))).toBe(true);
        expect(checked()).toEqual(["Month"]);
        expect(stops()).toEqual(["Month"]);
        expect(radios()[2]!.hasAttribute("disabled")).toBe(true);
    });

    it("picks on a press, both ways through v-model, and never empties by default", async () => {
        const { value } = render();
        await flushPromises();
        radios()[0]!.click();
        await flushPromises();
        expect(value.value).toBe("week");
        expect(checked()).toEqual(["Week"]);
        radios()[0]!.click();
        await flushPromises();
        expect(value.value).toBe("week");

        value.value = "year";
        await flushPromises();
        expect(checked()).toEqual(["Year"]);
        expect(stops()).toEqual(["Year"]);
    });

    it("empties on a press on the picked option with allowEmpty, and then Tab lands on the first", async () => {
        const { value } = render({ allowEmpty: true });
        await flushPromises();
        radios()[1]!.click();
        await flushPromises();
        expect(value.value).toBeNull();
        expect(checked()).toEqual([]);
        expect(stops()).toEqual(["Week"]);
    });

    it("moves and picks with the arrows, skipping disabled options and wrapping round", async () => {
        const { value } = render();
        await flushPromises();
        radios()[1]!.focus();
        await press("ArrowRight");
        expect(value.value).toBe("year");
        expect(document.activeElement?.textContent?.trim()).toBe("Year");
        await press("ArrowDown");
        expect(value.value).toBe("week");
        await press("ArrowLeft");
        expect(value.value).toBe("year");
        await press("Home");
        expect(value.value).toBe("week");
        await press("End");
        expect(value.value).toBe("year");
        expect(stops()).toEqual(["Year"]);
    });

    it("keeps its own value unbound, from defaultValue", async () => {
        mount(SegmentedControl<string>, { props: { options: PERIODS, defaultValue: "week" }, attachTo: document.body });
        await flushPromises();
        expect(checked()).toEqual(["Week"]);
        radios()[3]!.click();
        await flushPromises();
        expect(checked()).toEqual(["Year"]);
    });

    it("draws an option through #option, told whether it is picked", async () => {
        render({}, { option: ({ option, selected }: { option: SegmentedOption; selected: boolean }) => h("b", `${option.label}${selected ? "*" : ""}`) });
        await flushPromises();
        expect(radios().map(r => r.textContent)).toEqual(["Week", "Month*", "Quarter", "Year"]);
    });

    // Five medium words in a toolbar outweighed the page's title; and a word that grew when it
    // was picked pushed its neighbours along an inline band.
    it("draws the options regular and the picked one medium, each word holding its picked width", async () => {
        render();
        await flushPromises();
        for (const radio of radios()) {
            expect(radio.className).toContain("font-normal");
            expect(radio.className).toContain("data-[state=active]:font-medium");
        }
        const label = radios()[1]!.querySelector<HTMLElement>("[data-slot=segmented-control-label]")!;
        expect(label.dataset.text).toBe("Month");
        expect(label.className).toContain("after:content-[attr(data-text)]");
        expect(label.className).toContain("after:invisible");
        expect(radios()[1]!.textContent).toBe("Month");
    });

    // Inline, an option is as wide as its word (its width is measured in the site's gates). An
    // equal share of the band, the options' flex-1 with a word that may truncate, cut «Month».
    it("sizes an inline option to its word, and shares a fluid band", async () => {
        const { wrapper } = render();
        await flushPromises();
        expect(radios().every(r => r.classList.contains("flex-none") && !r.classList.contains("flex-1"))).toBe(true);
        wrapper.unmount();
        render({ fluid: true });
        await flushPromises();
        expect(radios().every(r => r.classList.contains("flex-1") && r.classList.contains("min-w-0"))).toBe(true);
    });

    it("stretches with fluid, and a disabled group has no Tab stop", async () => {
        render({ fluid: true, disabled: true });
        await flushPromises();
        expect(group().className).toContain("w-full");
        expect(stops()).toEqual([]);
        expect(radios().every(r => r.hasAttribute("disabled"))).toBe(true);
    });
});
