import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { PageHeader } from ".";

function router () {
    return createRouter({ history: createMemoryHistory(), routes: [{ path: "/:p(.*)", component: { render: () => null } }] });
}

describe("PageHeader", () => {
    it("is the page's h1 with its lead, and no back link unless given", () => {
        const w = mount(PageHeader, { props: { title: "fs01.fjord.local", lead: "The file server of Fjord Logistikk AS." } });
        expect(w.get("header h1").text()).toBe("fs01.fjord.local");
        expect(w.get("[data-slot=page-header-lead]").text()).toBe("The file server of Fjord Logistikk AS.");
        expect(w.find("[data-slot=page-header-back]").exists()).toBe(false);
        expect(w.find("[data-slot=page-header-actions]").exists()).toBe(false);
    });

    it("draws the back link for phones only, a RouterLink for a route and an <a> for a plain link", async () => {
        const r = router();
        await r.push("/servers/fs01");
        const w = mount(PageHeader, { props: { title: "fs01", back: { to: "/servers", label: "Servers" } }, global: { plugins: [r] } });
        const back = w.get("[data-slot=page-header-back]");
        expect(back.classes()).toContain("md:hidden");
        expect(back.get("a").attributes("href")).toBe("/servers");
        expect(back.get("a").classes()).toContain("min-h-11");
        expect(back.text()).toBe("Servers");

        const plain = mount(PageHeader, { props: { title: "fs01", back: { href: "#servers", label: "Servers" } } });
        expect(plain.get("[data-slot=page-header-back] a").attributes("href")).toBe("#servers");
    });

    it("puts the actions on the right, a rich lead under the title and the state below", () => {
        const w = mount(PageHeader, {
            props: { title: "fs01" },
            slots: {
                default: () => h("button", "Run a backup"),
                lead: () => h("p", { class: "rich" }, "Rich lead"),
                below: () => h("dl", { class: "state" }),
            },
        });
        expect(w.get("[data-slot=page-header-actions] button").text()).toBe("Run a backup");
        expect(w.get("h1").element.parentElement!.querySelector(".rich")).not.toBeNull();
        expect(w.find("header > .state").exists()).toBe(true);
    });
});
