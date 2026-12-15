import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { calendarLocale, DatePicker, useCalendarLocale, type DatePickerValue } from ".";
import { Dialog, DialogContent, DialogTitle } from "../dialog";
import { Label } from "../label";

// What the wrapper adds to OpenVue's DatePicker: v-model that also works unbound, the field's id and
// ARIA, the grid's ARIA, opening on a press and not on focus, the Escape a surrounding dialog must not see, the
// period's ends and band, and the day attributes OpenVue's keyboard reads. Placement and motion are
// e2e's (no layout here).

const DAY = new Date(2026, 11, 9);
const input = () => document.querySelector<HTMLInputElement>('[data-slot="date-picker-input"]')!;
const panel = () => document.querySelector<HTMLElement>('[data-slot="date-picker-content"]');
const isOpen = () => input().getAttribute("aria-expanded") === "true";
const day = (n: number) => [...document.querySelectorAll<HTMLElement>('[data-pc-section="day"]')].find(d => d.textContent?.trim() === String(n) && d.closest('[data-p-other-month="true"]') === null)!;
const key = (el: Element, k: string, code = k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, code, bubbles: true, cancelable: true }));
/** A single pick closes the panel 150 ms later (OpenVue's). */
const settle = async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await flushPromises();
};

function render (props: Record<string, unknown> = {}) {
    return mount(DatePicker, { props: { dateFormat: "dd/mm/yy", ...props }, attachTo: document.body, global: { stubs: { transition: false } } });
}

async function openPanel () {
    input().click();
    await flushPromises();
}

describe("DatePicker", () => {
    it("shows the bound date, emits the picked one, and follows the prop", async () => {
        const w = render({ modelValue: DAY });
        expect(input().value).toBe("09/12/2026");
        await openPanel();
        expect(isOpen()).toBe(true);
        day(15).click();
        await settle();
        const picked = w.emitted("update:modelValue")!.at(-1)![0] as Date;
        expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2026, 11, 15]);
        expect(isOpen()).toBe(false);

        await w.setProps({ modelValue: new Date(2027, 0, 3) });
        expect(input().value).toBe("03/01/2027");
        await w.setProps({ modelValue: null });
        expect(input().value).toBe("");
    });

    it("keeps its own value unbound, from defaultValue", async () => {
        render({ defaultValue: DAY });
        expect(input().value).toBe("09/12/2026");
        await openPanel();
        day(20).click();
        await settle();
        expect(input().value).toBe("20/12/2026");
    });

    it("puts the id, ARIA and test ids on the input, so a Label names it, and the rest on the box", () => {
        mount(defineComponent(() => () => [
            h(Label, { for: "due" }, () => "Due"),
            h(DatePicker, { "id": "due", "aria-describedby": "hint", "data-testid": "due", "invalid": true, "title": "box" }),
        ]), { attachTo: document.body });
        const field = input();
        expect(field.id).toBe("due");
        expect(field.labels?.[0]?.textContent).toBe("Due");
        expect(field.getAttribute("aria-describedby")).toBe("hint");
        expect(field.getAttribute("data-testid")).toBe("due");
        expect(field.getAttribute("aria-invalid")).toBe("true");
        expect(field.closest('[data-slot="date-picker"]')!.getAttribute("title")).toBe("box");
    });

    it("opens on a press of the field or its button, not when the field takes the focus", async () => {
        render();
        input().focus();
        await flushPromises();
        expect(isOpen()).toBe(false);
        await openPanel();
        expect(isOpen()).toBe(true);
        key(input(), "Escape");
        await flushPromises();
        expect(isOpen()).toBe(false);
        document.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!.click();
        await flushPromises();
        expect(isOpen()).toBe(true);
    });

    it("does not open when disabled", async () => {
        render({ disabled: true });
        await openPanel();
        expect(isOpen()).toBe(false);
    });

    it("closes on Escape back to the field, and the dialog it sits in stays open", async () => {
        const dialogOpen = ref(true);
        mount(defineComponent(() => () =>
            h(Dialog, { "open": dialogOpen.value, "onUpdate:open": (v: boolean) => (dialogOpen.value = v) }, () =>
                h(DialogContent, null, () => [h(DialogTitle, null, () => "New ticket"), h(DatePicker, { modelValue: DAY })]),
            ),
        ), { attachTo: document.body });
        await flushPromises();
        await nextTick();
        // The dialog focuses its first field; the calendar stays shut.
        expect(document.activeElement).toBe(input());
        expect(isOpen()).toBe(false);

        // From a day, with only `key` set (OpenVue's own handlers read `code`).
        await openPanel();
        day(9).focus();
        key(document.activeElement!, "Escape", "");
        await flushPromises();
        expect(isOpen()).toBe(false);
        expect(dialogOpen.value).toBe(true);
        expect(document.activeElement).toBe(input());

        // Closed, Escape is the dialog's again.
        key(input(), "Escape");
        await flushPromises();
        expect(dialogOpen.value).toBe(false);
    });

    it("starts the keyboard on the picked day and moves with the arrows, past days that cannot be picked", async () => {
        render({ modelValue: DAY, maxDate: new Date(2026, 11, 10) });
        await openPanel();
        // ArrowDown from the field (open) goes into the calendar, on the picked day, not today's.
        key(input(), "ArrowDown");
        await flushPromises();
        expect(document.activeElement?.textContent?.trim()).toBe("9");
        expect(day(11).getAttribute("data-p-disabled")).toBe("true");
        key(document.activeElement!, "ArrowRight");
        await flushPromises();
        expect(document.activeElement?.textContent?.trim()).toBe("10");
        key(document.activeElement!, "Enter");
        await settle();
        expect(input().value).toBe("10/12/2026");
    });

    it("picks a period: two dates, filled ends and a band between", async () => {
        const value = ref<DatePickerValue>(null);
        mount(defineComponent(() => () =>
            h(DatePicker, { "modelValue": value.value, "onUpdate:modelValue": (v: DatePickerValue) => (value.value = v), "selectionMode": "range", "dateFormat": "dd/mm/yy", "defaultValue": undefined }),
        ), { attachTo: document.body, global: { stubs: { transition: false } } });
        await openPanel();
        // OpenVue opens on today's month: go to a known one through the prop instead.
        value.value = [new Date(2026, 11, 7), null];
        await flushPromises();
        expect(day(7).hasAttribute("data-selected")).toBe(true);
        day(11).click();
        await flushPromises();
        const [start, end] = value.value as Date[];
        expect([start!.getDate(), end!.getDate()]).toEqual([7, 11]);
        expect(input().value).toBe("07/12/2026 - 11/12/2026");
        expect(isOpen()).toBe(true);
        const part = (n: number) => day(n).closest("td")!.getAttribute("data-range");
        expect([part(6), part(7), part(9), part(11), part(12)]).toEqual([null, "start", "middle", "end", null]);
        expect(day(9).hasAttribute("data-selected")).toBe(false);
        expect(day(11).hasAttribute("data-selected")).toBe(true);
    });

    it("picks a month in the month view", async () => {
        const w = render({ modelValue: DAY, view: "month", dateFormat: "mm/yy" });
        expect(input().value).toBe("12/2026");
        await openPanel();
        const months = [...document.querySelectorAll<HTMLElement>('[data-pc-section="month"]')];
        expect(months).toHaveLength(12);
        expect(months[11]!.getAttribute("data-p-selected")).toBe("true");
        months[2]!.click();
        await settle();
        const picked = w.emitted("update:modelValue")!.at(-1)![0] as Date;
        expect([picked.getFullYear(), picked.getMonth()]).toEqual([2026, 2]);
    });

    it("is a time field with timeOnly: the clock icon, hours and minutes in steps", async () => {
        const w = render({ modelValue: new Date(2026, 11, 9, 8, 30), timeOnly: true, stepMinute: 15 });
        expect(input().value).toBe("08:30");
        expect(document.querySelector(".lucide-clock")).not.toBeNull();
        await openPanel();
        expect(panel()!.querySelector("table")).toBeNull();
        const up = panel()!.querySelectorAll<HTMLButtonElement>('[data-pc-group-section="timepickerbutton"]')[2]!; // the minutes' up
        up.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
        up.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, button: 0 }));
        await flushPromises();
        const picked = w.emitted("update:modelValue")!.at(-1)![0] as Date;
        expect([picked.getHours(), picked.getMinutes()]).toEqual([8, 45]);
    });

    it("draws the calendar alone, in the page, with inline", () => {
        render({ inline: true, modelValue: DAY });
        expect(document.querySelector('[data-slot="date-picker-input"]')).toBeNull();
        expect(panel()?.closest('[data-slot="date-picker"]')).not.toBeNull();
        expect(panel()!.getAttribute("role")).toBeNull();
        expect(day(9).hasAttribute("data-selected")).toBe(true);
    });

    it("makes each day the grid's cell, and names the month and year buttons by their text", () => {
        render({ inline: true, modelValue: DAY });
        expect(day(9).getAttribute("role")).toBe("gridcell");
        expect(day(9).getAttribute("aria-selected")).toBe("true");
        expect(day(9).closest("td")!.getAttribute("role")).toBe("presentation");
        expect(day(9).closest("td")!.hasAttribute("aria-label")).toBe(false);
        const month = document.querySelector('[data-pc-section="selectmonth"]')!;
        expect([month.textContent, month.hasAttribute("aria-label")]).toEqual(["December", false]);
        expect(document.querySelector('[data-pc-section="selectyear"]')!.hasAttribute("aria-label")).toBe(false);
    });

    it("hands Today and Clear to OpenVue's button bar", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 11, 12));
        const w = render({ modelValue: DAY, showButtonBar: true });
        await openPanel();
        const [today, clear] = panel()!.querySelectorAll<HTMLButtonElement>('[data-pc-section="buttonbar"] button');
        expect(day(11).hasAttribute("data-today")).toBe(true);
        today!.click();
        await flushPromises();
        expect((w.emitted("update:modelValue")!.at(-1)![0] as Date).getDate()).toBe(11);
        clear!.click();
        await flushPromises();
        expect(w.emitted("update:modelValue")!.at(-1)![0]).toBeNull();
    });

    it("keeps an impossible date typed, marks the field invalid and tells the app, until a date is typed", async () => {
        const w = render({ modelValue: DAY });
        const field = input();
        const type = async (text: string) => {
            field.value = text;
            field.dispatchEvent(new Event("input", { bubbles: true }));
            await flushPromises();
        };
        field.focus();
        await type("31/02/2027");
        field.blur();
        await flushPromises();
        expect(field.value).toBe("31/02/2027");
        expect(field.getAttribute("aria-invalid")).toBe("true");
        expect(w.emitted("update:invalid")).toEqual([[true]]);
        expect(w.emitted("update:modelValue")).toBeUndefined();

        // Drawn again (a prop changed), the field still shows what was typed.
        await w.setProps({ placeholder: "dd/mm/yyyy" });
        expect(field.value).toBe("31/02/2027");

        // A date it can take clears it.
        field.focus();
        await type("28/02/2027");
        expect(field.getAttribute("aria-invalid")).toBeNull();
        expect(w.emitted("update:invalid")!.at(-1)).toEqual([false]);
        const typed = w.emitted("update:modelValue")!.at(-1)![0] as Date;
        expect([typed.getFullYear(), typed.getMonth(), typed.getDate()]).toEqual([2027, 1, 28]);
    });

    it("speaks the app's language: names, first day of the week and format from calendarLocale", async () => {
        const nb = calendarLocale("nb");
        expect(nb.firstDayOfWeek).toBe(1);
        expect(nb.monthNames[11]).toBe("desember");
        expect(nb.dayNames[0]).toBe("søndag");
        expect(nb.dateFormat).toBe("dd.mm.yy");
        expect(calendarLocale("en-US").firstDayOfWeek).toBe(0);

        mount(defineComponent(() => {
            useCalendarLocale("nb");
            return () => h(DatePicker, { modelValue: DAY });
        }), { attachTo: document.body, global: { stubs: { transition: false } } });
        await flushPromises();
        expect(input().value).toBe("09.12.2026");
        await openPanel();
        const headers = [...document.querySelectorAll('[data-pc-section="weekday"]')].map(th => th.textContent?.trim());
        expect(headers).toEqual(["ma", "ti", "on", "to", "fr", "lø", "sø"]);
        expect(panel()?.textContent).toContain("desember");
    });
});
