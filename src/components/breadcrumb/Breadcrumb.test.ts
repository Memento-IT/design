import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import { Breadcrumb } from ".";

const ITEMS = [{ label: "Servers", to: "/servers" }, { label: "srv-01" }];

function name (props: Record<string, unknown> = {}): string | undefined {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/:p(.*)", component: { render: () => null } }] });
    return mount(Breadcrumb, { props: { items: ITEMS, ...props }, global: { plugins: [router] } }).get("nav").attributes("aria-label");
}

/** With the app's OpenVue locale in Norwegian (OpenVue merges it into its defaults). */
function inNorwegian<T> (run: () => T): T {
    const plugins = config.global.plugins;
    config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { aria: { breadcrumb: "Brødsmulesti" } } }] : p));
    try {
        return run();
    } finally {
        config.global.plugins = plugins;
    }
}

// The trail's name is read out with it («Brødsmulesti, navigasjon»): in the app's language.
describe("Breadcrumb", () => {
    it("is named by `label`, else the app's OpenVue locale, else in English", () => {
        expect(name({ label: "Sti" })).toBe("Sti");
        expect(inNorwegian(() => name())).toBe("Brødsmulesti");
        expect(name()).toBe("Breadcrumb");
    });
});
