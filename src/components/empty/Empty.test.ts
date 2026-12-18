import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from ".";

// An empty state stands in for a page's or a section's content: its title is a heading (h2 unless
// `as` sets the level), its description a paragraph.

describe("Empty", () => {
    it("titles itself with an h2 by default", () => {
        const w = mount(EmptyTitle, { slots: { default: () => "No servers yet" } });
        expect(w.element.tagName).toBe("H2");
        expect(w.text()).toBe("No servers yet");
        expect(w.attributes("data-slot")).toBe("empty-title");
    });

    it("titles itself at the level `as` gives", () => {
        const w = mount(EmptyTitle, { props: { as: "h3" }, slots: { default: () => "No runs" } });
        expect(w.element.tagName).toBe("H3");
    });

    it("lays out its media, heading, description and content in order", () => {
        const w = mount(Empty, {
            slots: {
                default: () => [
                    h(EmptyHeader, () => [
                        h(EmptyMedia, { variant: "icon" }, () => h("svg", { "aria-hidden": "true" })),
                        h(EmptyTitle, () => "No servers yet"),
                        h(EmptyDescription, () => "Add one to start."),
                    ]),
                    h(EmptyContent, () => h("button", "Add a server")),
                ],
            },
        });
        expect(w.attributes("data-slot")).toBe("empty");
        expect(w.find("[data-slot=empty-icon]").attributes("data-variant")).toBe("icon");
        expect(w.find("[data-slot=empty-description]").element.tagName).toBe("P");
        expect(w.findAll("[data-slot] [data-slot]").map(n => n.attributes("data-slot"))).toEqual(["empty-header", "empty-icon", "empty-title", "empty-description", "empty-content"]);
        expect(w.find("[data-slot=empty-content] button").text()).toBe("Add a server");
    });
});

describe("Empty's size", () => {
    it("makes a compact title a step smaller, and a caller's size still wins", () => {
        const title = (cls?: string) => mount(Empty, { props: { size: "sm" }, slots: { default: () => h(EmptyTitle, { class: cls }, () => "Nothing") } }).find("[data-slot=empty-title]");
        expect(title().classes()).toContain("text-base");
        expect(title().classes()).not.toContain("text-lg");
        expect(title("text-sm").classes()).toEqual(expect.arrayContaining(["text-sm"]));
        expect(title("text-sm").classes()).not.toContain("text-base");
    });
});
