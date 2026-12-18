import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Kbd, KbdGroup } from ".";

// A key is a <kbd>; a combination is a <kbd> of <kbd>s, as HTML marks up keys pressed together.

describe("Kbd", () => {
    it("is a <kbd> holding its key", () => {
        const w = mount(Kbd, { slots: { default: () => "⌘" } });
        expect(w.element.tagName).toBe("KBD");
        expect(w.text()).toBe("⌘");
    });

    it("groups keys as a <kbd> of <kbd>s", () => {
        const w = mount(KbdGroup, { slots: { default: () => [h(Kbd, () => "Ctrl"), h(Kbd, () => "K")] } });
        expect(w.element.tagName).toBe("KBD");
        expect(w.attributes("data-slot")).toBe("kbd-group");
        expect(w.findAll(":scope > kbd").map(k => k.text())).toEqual(["Ctrl", "K"]);
    });
});
