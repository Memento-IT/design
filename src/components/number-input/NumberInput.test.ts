import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from ".";

// What the wrapper adds to OpenVue's InputNumber: a number (or null) for v-model, unbound use, the
// phone's number pad, and its own stepper buttons (greyed at the bounds, no focus on a finger's press).

function bound (props: Record<string, unknown> = {}, start: number | null = null) {
    const value = ref<number | null>(start);
    const wrapper = mount(
        defineComponent(() => () => h(NumberInput, { "modelValue": value.value, "onUpdate:modelValue": (v: number | null) => (value.value = v), ...props })),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const input = () => document.querySelector<HTMLInputElement>('[data-slot="number-input-input"]')!;
const button = (which: "increment" | "decrement") => document.querySelector<HTMLButtonElement>(`[data-slot="number-input-${which}"]`)!;

/** Types a character as a keyboard does: OpenVue reads the keypress and formats the text itself. */
async function type (text: string) {
    input().focus();
    input().setSelectionRange(input().value.length, input().value.length);
    for (const key of text) input().dispatchEvent(new KeyboardEvent("keypress", { key, bubbles: true, cancelable: true }));
    await flushPromises();
}
async function blur () {
    input().dispatchEvent(new FocusEvent("blur"));
    await flushPromises();
}
async function clear () {
    input().focus();
    input().setSelectionRange(0, input().value.length);
    input().dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", code: "Backspace", bubbles: true, cancelable: true }));
    await flushPromises();
}
async function tap (which: "increment" | "decrement", pointerType = "mouse") {
    const el = button(which);
    el.dispatchEvent(new PointerEvent("pointerdown", { pointerType, button: 0, bubbles: true, cancelable: true }));
    el.dispatchEvent(new PointerEvent("pointerup", { pointerType, button: 0, bubbles: true }));
    await flushPromises();
}

describe("NumberInput", () => {
    it("hands v-model a number when the field is left or on Enter, and null once cleared", async () => {
        const { value } = bound({ maxFractionDigits: 2, locale: "en-US" });
        await type("12.");
        // Nothing is written while typing, so the text is not reformatted under the caret.
        expect(value.value).toBeNull();
        expect(input().value).toBe("12.");
        await type("5");
        await blur();
        expect(value.value).toBe(12.5);
        expect(typeof value.value).toBe("number");
        await type("0");
        input().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(value.value).toBe(12.5);
        await clear();
        await blur();
        expect(value.value).toBeNull();
    });

    it("shows the model's value formatted, with its suffix, and follows the model", async () => {
        const { value } = bound({ suffix: " h", locale: "en-US" }, 7.5);
        await nextTick();
        expect(input().value).toBe("7.5 h");
        value.value = 8;
        await flushPromises();
        expect(input().value).toBe("8 h");
    });

    it("formats a currency in the locale's way", async () => {
        bound({ mode: "currency", currency: "EUR", locale: "fr-FR" }, 1250);
        await nextTick();
        expect(input().value.replace(/\s/g, " ")).toBe("1 250,00 €");
    });

    it("clamps to min and max when the field is left", async () => {
        const { value } = bound({ min: 10, max: 100 });
        await type("250");
        await blur();
        expect(value.value).toBe(100);
        expect(input().value).toBe("100");
        await clear();
        await type("3");
        await blur();
        expect(value.value).toBe(10);
    });

    it("works unbound from its default value", async () => {
        const changed = vi.fn();
        mount(NumberInput, { props: { "defaultValue": 3, "showButtons": true, "onUpdate:modelValue": changed }, attachTo: document.body });
        await nextTick();
        expect(input().value).toBe("3");
        await tap("increment");
        expect(changed).toHaveBeenLastCalledWith(4);
        expect(input().value).toBe("4");
    });

    it("steps with the arrow keys, by `step`", async () => {
        const { value } = bound({ step: 5, min: 0 }, 10);
        input().dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", code: "ArrowUp", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(value.value).toBe(15);
        input().dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", code: "ArrowDown", bubbles: true, cancelable: true }));
        await flushPromises();
        expect(value.value).toBe(10);
    });

    it("draws stepper buttons only when asked, minus first, out of the tab order and greyed at the bounds", async () => {
        const { wrapper: first } = bound({}, 1);
        expect(button("increment")).toBeNull();

        first.unmount();
        const { value } = bound({ showButtons: true, min: 0, max: 2 }, 1);
        await nextTick();
        for (const which of ["increment", "decrement"] as const) {
            expect(button(which).getAttribute("tabindex")).toBe("-1");
            expect(button(which).getAttribute("aria-hidden")).toBe("true");
        }
        expect(button("decrement").className).toContain("order-first");
        await tap("increment");
        expect(value.value).toBe(2);
        expect(button("increment").disabled).toBe(true);
        await tap("decrement");
        await tap("decrement");
        expect(value.value).toBe(0);
        expect(button("decrement").disabled).toBe(true);
        expect(button("increment").disabled).toBe(false);
    });

    it("steps on a finger's press without focusing the field (the phone's keyboard stays closed)", async () => {
        const { value } = bound({ showButtons: true }, 1);
        await tap("increment", "touch");
        expect(value.value).toBe(2);
        expect(document.activeElement).not.toBe(input());
        await tap("increment", "mouse");
        expect(value.value).toBe(3);
        expect(document.activeElement).toBe(input());
    });

    it("asks a phone for the decimal pad, or the digits-only pad when there can be no fraction", async () => {
        const { wrapper: first } = bound({ maxFractionDigits: 2 });
        // OpenVue would ask for "numeric" here (no minFractionDigits), which has no decimal key.
        expect(input().getAttribute("inputmode")).toBe("decimal");
        first.unmount();
        bound({ maxFractionDigits: 0, useGrouping: false });
        expect(input().getAttribute("inputmode")).toBe("numeric");
    });

    it("puts its id, ARIA and attributes on the input, the class on the box", async () => {
        bound({ "id": "pause", "aria-label": "Pause", "data-testid": "pause", "invalid": true, "class": "w-24", "align": "end" });
        expect(input().id).toBe("pause");
        expect(input().getAttribute("role")).toBe("spinbutton");
        expect(input().getAttribute("aria-label")).toBe("Pause");
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(input().dataset["testid"]).toBe("pause");
        expect(input().className).toContain("text-right");
        expect(input().className).toContain("tabular-nums");
        const box = document.querySelector('[data-slot="number-input"]')!;
        expect(box.className).toContain("w-24");
        expect(box.className).not.toContain("w-full");
    });
});
