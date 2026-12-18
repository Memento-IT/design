import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { Monogram } from ".";

describe("Monogram", () => {
    it("shows the image on a neutral square, falls back to the tinted initials when it fails, and tries a new one", async () => {
        const w = mount(Monogram, { props: { text: "fjord", hue: 200, src: "/logos/fjord.png" } });
        expect(w.find("img").attributes("src")).toBe("/logos/fjord.png");
        expect(w.classes()).not.toContain("monogram");
        expect(w.attributes("aria-hidden")).toBe("true");

        await w.find("img").trigger("error");
        expect(w.find("img").exists()).toBe(false);
        expect(w.text()).toBe("FJ");
        expect(w.classes()).toContain("monogram");
        expect(w.attributes("style")).toContain("--mono-h: 200");

        await w.setProps({ src: "/logos/fjord.svg" });
        expect(w.find("img").attributes("src")).toBe("/logos/fjord.svg");
    });
});
