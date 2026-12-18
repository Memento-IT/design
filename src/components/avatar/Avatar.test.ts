import { mount } from "@vue/test-utils";
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup, hueOf, identityColor, initialsOf } from ".";

describe("initialsOf", () => {
    it("takes the first letter of the first and the last word, upper case", () => {
        expect(initialsOf("Ingrid Berg")).toBe("IB");
        expect(initialsOf("  ola   nordmann dahl ")).toBe("OD");
        expect(initialsOf("Øystein")).toBe("Ø");
        expect(initialsOf("")).toBe("?");
        expect(initialsOf("   ")).toBe("?");
    });
});

describe("hueOf", () => {
    it("gives a name the same hue every time, 0–359, and spreads names round the wheel", () => {
        expect(hueOf("Ingrid Berg")).toBe(hueOf("Ingrid Berg"));
        const names = ["Ingrid Berg", "Ola Dahl", "Kari Nilsen", "Fjord Logistikk AS", "Berg Regnskap AS", "Tind Arkitekter AS", "Ingrid Bern", "a", "b", ""];
        const hues = names.map(hueOf);
        for (const hue of hues) {
            expect(Number.isInteger(hue)).toBe(true);
            expect(hue).toBeGreaterThanOrEqual(0);
            expect(hue).toBeLessThan(360);
        }
        expect(new Set(hues).size).toBe(names.length);
    });

    it("does not move between releases (apps keep a person's colour)", () => {
        expect([hueOf("Ingrid Berg"), hueOf("Fjord Logistikk AS"), hueOf("")]).toEqual([296, 349, 61]);
    });
});

describe("Avatar", () => {
    it("draws the initials on the person's own tint, silent beside their name", () => {
        const w = mount(Avatar, { props: { name: "Ingrid Berg" } });
        expect(w.text()).toBe("IB");
        expect(w.classes()).toEqual(expect.arrayContaining(["monogram", "rounded-full", "size-7"]));
        expect(w.attributes("style")).toContain(`--mono-h: ${hueOf("Ingrid Berg")}`);
        expect(w.attributes("aria-hidden")).toBe("true");
        expect(w.attributes("role")).toBeUndefined();
        expect(mount(Avatar, { props: { name: "Ingrid Berg", hue: 120 } }).attributes("style")).toContain("--mono-h: 120");
    });

    it("is a grey ? without a name, and a named picture with a label", () => {
        const empty = mount(Avatar, { props: { name: "" } });
        expect(empty.text()).toBe("?");
        expect(empty.classes()).not.toContain("monogram");
        const named = mount(Avatar, { props: { name: "Ingrid Berg", label: "Ingrid Berg", size: "xl" } });
        expect(named.attributes("role")).toBe("img");
        expect(named.attributes("aria-label")).toBe("Ingrid Berg");
        expect(named.attributes("aria-hidden")).toBeUndefined();
        expect(named.classes()).toEqual(expect.arrayContaining(["size-12", "text-base"]));
    });

    it("shows the picture, falls back to the initials when it fails, and tries a new one", async () => {
        const w = mount(Avatar, { props: { name: "Ingrid Berg", src: "/people/ingrid.jpg" } });
        expect(w.find("img").attributes("src")).toBe("/people/ingrid.jpg");
        expect(w.find("img").attributes("alt")).toBe("");
        expect(w.classes()).not.toContain("monogram");

        await w.find("img").trigger("error");
        expect(w.find("img").exists()).toBe(false);
        expect(w.text()).toBe("IB");
        expect(w.classes()).toContain("monogram");

        await w.setProps({ src: "/people/ingrid-2.jpg" });
        expect(w.find("img").attributes("src")).toBe("/people/ingrid-2.jpg");
    });
});

describe("AvatarGroup", () => {
    const PEOPLE = ["Ingrid Berg", "Ola Dahl", "Kari Nilsen", "Per Lunde", "Siri Moe"];
    const avatars = () => PEOPLE.map(name => h(Avatar, { name }));

    it("shows `max` avatars at its size and a +N chip for the rest, named for a screen reader", () => {
        const w = mount(AvatarGroup, { props: { max: 2, size: "lg" }, slots: { default: avatars } });
        const shown = w.findAll("[data-slot=avatar]");
        expect(shown.map(a => a.text())).toEqual(["IB", "OD"]);
        expect(shown.every(a => a.classes().includes("size-10"))).toBe(true);
        const more = w.find("[data-slot=avatar-more]");
        expect(more.text()).toBe("+3");
        expect(more.attributes("role")).toBe("img");
        expect(more.attributes("aria-label")).toBe("3 more");
        expect(more.classes()).toContain("size-10");
    });

    it("shows them all without `max`, and reads as one picture with a label", () => {
        const all = mount(AvatarGroup, { slots: { default: avatars } });
        expect(all.findAll("[data-slot=avatar]")).toHaveLength(5);
        expect(all.find("[data-slot=avatar-more]").exists()).toBe(false);

        const named = mount(AvatarGroup, { props: { max: 3, label: "Ingrid Berg, Ola Dahl, Kari Nilsen and 2 more" }, slots: { default: avatars } });
        expect(named.attributes("role")).toBe("img");
        expect(named.attributes("aria-label")).toBe("Ingrid Berg, Ola Dahl, Kari Nilsen and 2 more");
        expect(named.find("[data-slot=avatar-more]").attributes("aria-label")).toBeUndefined();
    });
});

describe("identityColor", () => {
    it("draws a name's hue at the theme's identity lightness and chroma", () => {
        const hue = hueOf("Fjord Logistikk AS");
        expect(identityColor("Fjord Logistikk AS")).toMatch(new RegExp(`^oklch\\(var\\(--identity-l\\) var\\(--identity-c\\) ${hue}\\)$`));
        expect(identityColor(200).endsWith("var(--identity-c) 200)")).toBe(true);
    });
});
