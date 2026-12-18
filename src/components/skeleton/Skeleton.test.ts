import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { Skeleton } from ".";

// A placeholder while content loads: nothing to read out, and sized by its classes alone (OpenVue's
// own inline size and position are nulled).

describe("Skeleton", () => {
    it("is hidden from assistive tech", () => {
        const w = mount(Skeleton);
        expect(w.attributes("aria-hidden")).toBe("true");
        expect(w.attributes("data-slot")).toBe("skeleton");
        expect(w.text()).toBe("");
    });

    it("leaves its size and place to its classes, with no inline width, height or position", () => {
        const w = mount(Skeleton, { props: { class: "h-4 w-32" } });
        const style = (w.element as HTMLElement).style;
        expect(style.width).toBe("");
        expect(style.height).toBe("");
        expect(style.position).toBe("");
        expect(w.classes()).toEqual(expect.arrayContaining(["h-4", "w-32"]));
    });
});
