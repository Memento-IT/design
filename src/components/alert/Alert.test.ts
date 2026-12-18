import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Alert, AlertDescription, AlertTitle } from ".";

// OpenVue's Message makes every message an assertive live region. An Alert is `role="alert"` by
// default (which is assertive by itself); a caller's `role="status"` keeps it polite, so the
// assertive attributes Message adds are not put back.

const root = () => document.querySelector<HTMLElement>("[data-slot=alert]")!;

describe("Alert", () => {
    it("is an alert by default, with its title and description inside", () => {
        mount(Alert, {
            slots: { default: () => [h("svg", { "aria-hidden": "true" }), h(AlertTitle, () => "Payment failed"), h(AlertDescription, () => "The card was declined.")] },
            attachTo: document.body,
        });
        expect(root().getAttribute("role")).toBe("alert");
        expect(root().hasAttribute("aria-live")).toBe(false);
        expect(root().hasAttribute("aria-atomic")).toBe(false);
        expect(root().querySelector("[data-slot=alert-title]")?.textContent).toBe("Payment failed");
        expect(root().querySelector("[data-slot=alert-description]")?.textContent).toBe("The card was declined.");
        // The icon sits in the grid beside the words, one element down from the box.
        expect(root().querySelector("svg")?.parentElement?.parentElement).toBe(root());
    });

    it("passes a caller's role=status through, without the assertive live attributes", () => {
        mount(Alert, { attrs: { role: "status" }, slots: { default: () => "Saved." }, attachTo: document.body });
        expect(root().getAttribute("role")).toBe("status");
        expect(root().getAttribute("aria-live")).not.toBe("assertive");
        expect(root().hasAttribute("aria-live")).toBe(false);
        expect(root().hasAttribute("aria-atomic")).toBe(false);
    });

    it("keeps a live region the caller asked for, and puts other attributes on the box", () => {
        mount(Alert, { attrs: { "role": "status", "aria-live": "polite", "id": "sync", "data-testid": "sync-alert" }, slots: { default: () => "Syncing…" }, attachTo: document.body });
        expect(root().getAttribute("aria-live")).toBe("polite");
        expect(root().id).toBe("sync");
        expect(root().dataset["testid"]).toBe("sync-alert");
        expect(document.querySelectorAll("#sync")).toHaveLength(1);
    });
});
