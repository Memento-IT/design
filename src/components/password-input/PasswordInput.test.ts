import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { PasswordInput, passwordStrength } from ".";

// What the wrapper adds to OpenVue's Password: one show/hide toggle that keeps the focus in the
// field, the strength meter inline under it (OpenVue only floats it), and unbound use.

function bound (props: Record<string, unknown> = {}, start = "") {
    const value = ref(start);
    const wrapper = mount(
        defineComponent(() => () => h(PasswordInput, { "modelValue": value.value, "onUpdate:modelValue": (v: string) => (value.value = v), ...props })),
        { attachTo: document.body },
    );
    return { wrapper, value };
}
const input = () => document.querySelector<HTMLInputElement>('[data-slot="password-input-input"]')!;
const toggle = () => document.querySelector<HTMLButtonElement>('[data-slot="password-input-toggle"]')!;
const meter = () => document.querySelector<HTMLElement>('[data-slot="password-input-strength"]');
async function type (text: string) {
    input().value = text;
    input().dispatchEvent(new Event("input", { bubbles: true }));
    await flushPromises();
}

describe("PasswordInput", () => {
    it("binds v-model both ways", async () => {
        const { value } = bound({}, "Fjord-2026");
        expect(input().value).toBe("Fjord-2026");
        await type("Nordlys-99");
        expect(value.value).toBe("Nordlys-99");
        value.value = "";
        await flushPromises();
        expect(input().value).toBe("");
    });

    it("works unbound from its default value", async () => {
        const changed = vi.fn();
        mount(PasswordInput, { props: { "defaultValue": "abc", "onUpdate:modelValue": changed }, attachTo: document.body });
        expect(input().value).toBe("abc");
        await type("abcd");
        expect(changed).toHaveBeenLastCalledWith("abcd");
        expect(input().value).toBe("abcd");
    });

    it("shows and hides the password with one toggle: its name stays, aria-pressed says the state, the focus stays in the field", async () => {
        bound({ showLabel: "Show password" }, "secret");
        expect(input().type).toBe("password");
        expect(toggle().getAttribute("aria-pressed")).toBe("false");
        expect(toggle().getAttribute("aria-label")).toBe("Show password");
        expect(toggle().getAttribute("aria-controls")).toBe(input().id);

        input().focus();
        const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
        toggle().dispatchEvent(down);
        // A press does not take the focus (nor close a phone's keyboard).
        expect(down.defaultPrevented).toBe(true);
        const before = toggle();
        toggle().click();
        await flushPromises();
        expect(input().type).toBe("text");
        expect(toggle()).toBe(before);
        expect(toggle().getAttribute("aria-pressed")).toBe("true");
        expect(toggle().getAttribute("aria-label")).toBe("Show password");
        expect(document.activeElement).toBe(input());

        toggle().click();
        await flushPromises();
        expect(input().type).toBe("password");
        expect(toggle().getAttribute("aria-pressed")).toBe("false");
    });

    it("names the toggle from OpenVue's locale by default, and has no toggle with toggleMask off", async () => {
        const { wrapper: first } = bound();
        expect(toggle().getAttribute("aria-label")).toBe("Show Password");
        first.unmount();
        bound({ toggleMask: false });
        expect(toggle()).toBeNull();
    });

    it("shows the strength inline with feedback, at three levels, in a polite live region tied to the field", async () => {
        bound({ feedback: true, promptLabel: "Choose a password", weakLabel: "Weak", mediumLabel: "Medium", strongLabel: "Strong" });
        const caption = () => meter()!.querySelector("p")!;
        const filled = () => [...meter()!.querySelectorAll("[aria-hidden] > span")].map(s => s.className.match(/bg-(destructive|warning|muted-foreground)\b/)?.[1] ?? "");

        expect(caption().textContent?.trim()).toBe("Choose a password");
        expect(caption().getAttribute("aria-live")).toBe("polite");
        expect(input().getAttribute("aria-describedby")).toContain(caption().id);
        expect(filled()).toEqual(["", "", ""]);

        await type("abc");
        expect(meter()!.dataset["strength"]).toBe("1");
        expect(caption().textContent?.trim()).toBe("Weak");
        expect(filled()).toEqual(["destructive", "", ""]);

        await type("abc123");
        expect(meter()!.dataset["strength"]).toBe("2");
        expect(caption().textContent?.trim()).toBe("Medium");
        expect(filled()).toEqual(["warning", "warning", ""]);

        await type("Abc12345");
        expect(meter()!.dataset["strength"]).toBe("3");
        expect(caption().textContent?.trim()).toBe("Strong");
        // Strong is fine, and fine is grey (the colour rule), not green.
        expect(filled()).toEqual(["muted-foreground", "muted-foreground", "muted-foreground"]);
    });

    it("has no meter without feedback, and no floating panel either way", async () => {
        const { wrapper: first } = bound({}, "abc");
        input().focus();
        await flushPromises();
        expect(meter()).toBeNull();
        first.unmount();
        bound({ feedback: true }, "abc");
        input().dispatchEvent(new FocusEvent("focus"));
        await flushPromises();
        expect(document.querySelectorAll('[data-pc-section="overlay"]')).toHaveLength(0);
    });

    it("asks for a new password with feedback, the current one without, unless told", async () => {
        const { wrapper: first } = bound({ feedback: true });
        expect(input().getAttribute("autocomplete")).toBe("new-password");
        first.unmount();
        const { wrapper: second } = bound();
        expect(input().getAttribute("autocomplete")).toBe("current-password");
        second.unmount();
        bound({ autocomplete: "off" });
        expect(input().getAttribute("autocomplete")).toBe("off");
    });

    it("puts its id, ARIA and attributes on the input, the class on the whole", async () => {
        bound({ "id": "login-password", "invalid": true, "aria-describedby": "login-error", "minlength": 8, "data-testid": "pw", "class": "max-w-xs" });
        expect(input().id).toBe("login-password");
        expect(input().getAttribute("aria-invalid")).toBe("true");
        expect(input().getAttribute("aria-describedby")).toBe("login-error");
        expect(input().getAttribute("minlength")).toBe("8");
        expect(input().dataset["testid"]).toBe("pw");
        const root = document.querySelector('[data-slot="password-input"]')!;
        expect(root.className).toContain("max-w-xs");
        // OpenVue's own live region (its prompt) is hidden: the kit's runs no unstyled text on the page.
        expect(document.querySelector('[data-p-hidden-accessible="true"]')?.className).toContain("hidden");
    });

    it("follows a change of its attributes (an error message tied to it as it appears)", async () => {
        const error = ref<string>();
        mount(defineComponent(() => () => h(PasswordInput, { "aria-describedby": error.value })), { attachTo: document.body });
        expect(input().hasAttribute("aria-describedby")).toBe(false);
        error.value = "confirm-error";
        await flushPromises();
        expect(input().getAttribute("aria-describedby")).toBe("confirm-error");
    });

    it("rates a password as OpenVue does", () => {
        expect([passwordStrength(""), passwordStrength("abc"), passwordStrength("abcdef1"), passwordStrength("Abcdefg1")]).toEqual([0, 1, 2, 3]);
        expect(passwordStrength("abcd", "^.{2,}", "^.{4,}")).toBe(3);
    });
    it("draws a leading mark before the field, hidden from screen readers", () => {
        mount(PasswordInput, { props: { modelValue: "" }, slots: { leading: () => h("svg", { "data-testid": "lock" }) }, attachTo: document.body });
        const leading = document.querySelector("[data-slot=password-input-leading]")!;
        expect(leading.getAttribute("aria-hidden")).toBe("true");
        expect(leading.querySelector("[data-testid=lock]")).not.toBeNull();
        expect(document.querySelector("input")!.className).toContain("pl-2");
    });
});
