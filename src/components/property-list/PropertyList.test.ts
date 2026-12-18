import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Property, PropertyList } from ".";

// A description list: each label a <dt>, read with its value in the <dd> after it. The value sits
// in a pill unless `plain`.

describe("PropertyList", () => {
    it("is a <dl> whose labels are <dt>s and values <dd>s", () => {
        const w = mount(PropertyList, {
            slots: { default: () => [h(Property, { label: "Status" }, () => "Running"), h(Property, { label: "Runner" }, () => "atlas-02")] },
        });
        expect(w.element.tagName).toBe("DL");
        expect(w.findAll("dt").map(d => d.text())).toEqual(["Status", "Runner"]);
        expect(w.findAll("dd").map(d => d.text())).toEqual(["Running", "atlas-02"]);
        // Each pair in its own <div> (allowed in a <dl>), the <dt> before its <dd>.
        for (const pair of w.findAll("[data-slot=property]")) {
            expect(pair.element.tagName).toBe("DIV");
            expect([...pair.element.children].map(c => c.tagName)).toEqual(["DT", "DD"]);
        }
    });

    it("puts the value in a pill unless plain", () => {
        const pill = mount(Property, { props: { label: "Branch" }, slots: { default: () => "main" } });
        expect(pill.find("dd > span").classes()).toContain("rounded-full");
        const plain = mount(Property, { props: { label: "Notify", plain: true }, slots: { default: () => h("button", "Off") } });
        expect(plain.find("dd > span").classes()).not.toContain("rounded-full");
        expect(plain.find("dd button").text()).toBe("Off");
    });

    it("lets a wrapped value take more lines instead of cutting it", () => {
        const w = mount(Property, { props: { label: "Verdict", wrap: true }, slots: { default: () => "Allowed: the change touches docs only" } });
        expect(w.find("dd > span").classes()).not.toContain("truncate");
    });
});
