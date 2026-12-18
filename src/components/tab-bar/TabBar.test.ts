import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { TabBar, TabBarItem } from ".";

/** Mounts as an app whose OpenVue locale holds these words (the setup installs OpenVue once). */
function bar (locale?: Record<string, unknown>) {
    const plugins = config.global.plugins;
    if (locale) config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale }] : p));
    try {
        return mountBar();
    } finally {
        config.global.plugins = plugins;
    }
}

const mountBar = () =>
    mount(TabBar, {
        slots: {
            default: () => [
                h(TabBarItem, { href: "/home", active: true, count: 3, countTone: "warning" }, { default: () => "Home", icon: () => h("svg") }),
                h(TabBarItem, { href: "/work", count: 0 }, { default: () => "Work" }),
                h(TabBarItem, { "as": "button", "aria-expanded": "false" }, { default: () => "More" }),
            ],
        },
    });

describe("TabBar", () => {
    it("is a named nav of links, the page on screen marked current, a count only when there is one", () => {
        const w = bar();
        expect(w.element.tagName).toBe("NAV");
        expect(w.attributes("aria-label")).toBe("Tabs");
        const items = w.findAll("[data-slot=tab-bar-item]");
        expect(items.map(i => i.element.tagName)).toEqual(["A", "A", "BUTTON"]);
        expect(items[0]!.attributes("aria-current")).toBe("page");
        expect(items[1]!.attributes("aria-current")).toBeUndefined();
        expect(items[0]!.find("[data-slot=tab-bar-count]").text()).toBe("3");
        expect(items[0]!.find("[data-slot=tab-bar-count]").classes()).toContain("bg-warning");
        expect(items[1]!.find("[data-slot=tab-bar-count]").exists()).toBe(false);
        expect(items[2]!.attributes("type")).toBe("button");
        expect(items[2]!.attributes("aria-expanded")).toBe("false");
        expect(items[0]!.find("[aria-hidden=true] svg").exists()).toBe(true);
    });

    it("reads a count's label in place of the bare number", () => {
        const w = mount(TabBarItem, { props: { href: "/me", count: 3, countLabel: "3 unread" }, slots: { default: () => "Profile" } });
        expect(w.find("[data-slot=tab-bar-count]").attributes("aria-hidden")).toBe("true");
        expect(w.find(".sr-only").text()).toBe(", 3 unread");
    });

    it("takes its name from the app's locale", () => {
        expect(bar({ memento: { tabBar: "Faner" } }).attributes("aria-label")).toBe("Faner");
    });
});
