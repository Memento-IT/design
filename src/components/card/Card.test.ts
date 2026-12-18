import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from ".";

describe("Card", () => {
    it("titles with an h3 by default, the level the page needs with `as`", () => {
        expect(mount(CardTitle, { slots: { default: "Notifications" } }).element.tagName).toBe("H3");
        expect(mount(CardTitle, { props: { as: "h2" }, slots: { default: "Notifications" } }).element.tagName).toBe("H2");
    });

    it("lays out its parts, each with its slot and the caller's class last", () => {
        const w = mount(Card, {
            props: { class: "max-w-md" },
            slots: {
                default: () => [
                    h(CardHeader, () => [h(CardTitle, () => "Backups"), h(CardDescription, () => "Every night at 02:00."), h(CardAction, () => h("button", "Edit"))]),
                    h(CardContent, () => "Content"),
                    h(CardFooter, () => h("button", "Save")),
                ],
            },
        });
        expect(w.attributes("data-slot")).toBe("card");
        expect(w.classes()).toContain("max-w-md");
        expect(w.classes()).toContain("rounded-xl");
        for (const part of ["card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"]) {
            expect(w.find(`[data-slot=${part}]`).exists()).toBe(true);
        }
        expect(w.get("[data-slot=card-description]").element.tagName).toBe("P");
    });
});
