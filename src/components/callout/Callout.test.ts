import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { Callout } from ".";

// A note above a page's content: no live region of its own (OpenVue's Message would make it an
// assertive alert), only the role its caller gives it. Its status mark is decorative: the words say it.

const root = () => document.querySelector<HTMLElement>("[data-slot=callout]")!;
const mark = () => root().querySelector<HTMLElement>("[data-slot=status-dot]")!;

describe("Callout", () => {
    it("has no role and no live region by default, and an idle mark", () => {
        mount(Callout, { slots: { default: () => "Billing moves to the new system on Monday." }, attachTo: document.body });
        expect(root().hasAttribute("role")).toBe(false);
        expect(root().hasAttribute("aria-live")).toBe(false);
        expect(root().hasAttribute("aria-atomic")).toBe(false);
        expect(root().dataset["status"]).toBe("idle");
        expect(mark().dataset["status"]).toBe("idle");
        expect(root().textContent?.trim()).toBe("Billing moves to the new system on Monday.");
    });

    it("hides its status mark from assistive tech", () => {
        mount(Callout, { props: { status: "failed" }, slots: { default: () => "The last backup failed." }, attachTo: document.body });
        expect(mark().dataset["status"]).toBe("failed");
        expect(mark().getAttribute("aria-hidden")).toBe("true");
        expect(mark().hasAttribute("role")).toBe(false);
        expect(mark().hasAttribute("aria-label")).toBe(false);
    });

    it("takes the role the caller gives it, and other attributes on the box", () => {
        mount(Callout, { props: { status: "waiting" }, attrs: { "role": "alert", "data-testid": "approval" }, slots: { default: () => "Waiting on your approval." }, attachTo: document.body });
        expect(root().getAttribute("role")).toBe("alert");
        expect(root().hasAttribute("aria-live")).toBe(false);
        expect(root().dataset["testid"]).toBe("approval");
        expect(root().dataset["status"]).toBe("waiting");
    });
});
