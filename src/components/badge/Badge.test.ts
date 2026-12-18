import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Badge } from ".";

// A word in a small box, or a tone's word in its colour (red broken, orange waiting on you, blue
// at work, grey fine). `asChild` lends the look to its one child (a link) instead.

describe("Badge", () => {
    it("is one <span> holding its words", () => {
        const w = mount(Badge, { slots: { default: () => "Beta" } });
        expect(w.element.tagName).toBe("SPAN");
        expect(w.attributes("data-slot")).toBe("badge");
        expect(w.text()).toBe("Beta");
        expect(w.findAll("span")).toHaveLength(1);
    });

    it("draws a tone in its colour", () => {
        const tones = { destructive: "text-destructive-foreground", warning: "text-warning-foreground", info: "text-info-foreground", success: "text-muted-foreground", secondary: "text-muted-foreground" } as const;
        for (const [variant, colour] of Object.entries(tones)) {
            const w = mount(Badge, { props: { variant: variant as keyof typeof tones }, slots: { default: () => variant } });
            expect(w.classes()).toContain(colour);
            w.unmount();
        }
    });

    it("lends its look to its one child with asChild", () => {
        const w = mount(Badge, { props: { asChild: true, variant: "outline", class: "ml-2" }, slots: { default: () => h("a", { href: "/runs/42" }, "#42") } });
        expect(w.element.tagName).toBe("A");
        expect(w.attributes("href")).toBe("/runs/42");
        expect(w.attributes("data-slot")).toBe("badge");
        expect(w.classes()).toContain("ml-2");
        expect(w.find("span").exists()).toBe(false);
    });
});

describe("Badge's soft look", () => {
    it("is a tinted pill with a dot in the variant's colour, the dot hidden from screen readers", () => {
        const w = mount(Badge, { props: { variant: "success", soft: true }, slots: { default: () => "Approuvée" } });
        expect(w.classes()).toEqual(expect.arrayContaining(["bg-success-soft", "text-success-foreground", "rounded-full"]));
        expect(w.find("[data-slot=badge-dot]").attributes("aria-hidden")).toBe("true");
        expect(w.text()).toBe("Approuvée");
        expect(mount(Badge, { props: { variant: "success" }, slots: { default: () => "Done" } }).find("[data-slot=badge-dot]").exists()).toBe(false);
    });
});
