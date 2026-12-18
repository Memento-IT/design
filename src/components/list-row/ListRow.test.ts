import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { ListRow } from ".";

describe("ListRow's monogram", () => {
    it("draws the initials, the leading slot in their place, or the image", async () => {
        const w = mount(ListRow, { props: { title: "Fjord Logistikk AS", monogram: "fl", hue: 200 } });
        const tile = () => w.find("[data-slot=monogram]");
        expect(tile().text()).toBe("FL");
        expect(tile().classes()).toContain("monogram");

        await w.setProps({ monogramSrc: "/logos/fjord.png" });
        expect(tile().find("img").attributes("src")).toBe("/logos/fjord.png");

        const slotted = mount(ListRow, { props: { title: "srv-fjord-01", monogram: "fl" }, slots: { leading: "<svg data-icon />" } });
        expect(slotted.find("[data-slot=monogram] [data-icon]").exists()).toBe(true);
        expect(slotted.find("[data-slot=monogram]").text()).toBe("");
        expect(mount(ListRow, { props: { title: "No mark" } }).find("[data-slot=monogram]").exists()).toBe(false);
    });
});
