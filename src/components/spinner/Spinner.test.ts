import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { Spinner } from ".";

describe("Spinner", () => {
    it("is a status named Loading by default, or by its label", () => {
        const plain = mount(Spinner);
        expect(plain.attributes("role")).toBe("status");
        expect(plain.attributes("aria-label")).toBe("Loading");
        expect(plain.attributes("data-keep-motion")).toBeDefined();
        expect(plain.classes()).toContain("text-muted-foreground");
        expect(plain.classes()).toContain("size-5");

        const named = mount(Spinner, { props: { label: "Syncing the mailboxes", size: "lg", tone: "info" } });
        expect(named.attributes("aria-label")).toBe("Syncing the mailboxes");
        expect(named.classes()).toContain("text-info");
        expect(named.classes()).toContain("size-8");
    });

    it("is named from the app's OpenVue locale (memento.loading)", () => {
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { memento: { loading: "Laster" } } }] : p));
        try {
            expect(mount(Spinner).attributes("aria-label")).toBe("Laster");
        } finally {
            config.global.plugins = plugins;
        }
    });

    it("decorative is hidden from screen readers, with no role or name", () => {
        const w = mount(Spinner, { props: { decorative: true, size: "sm" } });
        expect(w.attributes("aria-hidden")).toBe("true");
        expect(w.attributes("role")).toBeUndefined();
        expect(w.attributes("aria-label")).toBeUndefined();
        expect(w.classes()).toContain("size-4");
    });
});
