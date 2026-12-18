import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { Stat } from ".";

describe("Stat", () => {
    it("shows the label, the figure in tabular figures and the hint", () => {
        const w = mount(Stat, { props: { label: "Open tickets", value: 42, hint: "3 since yesterday" } });
        expect(w.get("[data-slot=stat-label]").text()).toBe("Open tickets");
        const value = w.get("[data-slot=stat-value]");
        expect(value.text()).toBe("42");
        expect(value.classes()).toContain("tabular-nums");
        expect(value.classes()).toContain("text-2xl");
        expect(w.get("[data-slot=stat-hint]").text()).toBe("3 since yesterday");
        expect(w.find("[data-slot=stat-delta]").exists()).toBe(false);
    });

    it("takes the figure from its slot, and a larger one with emphasis", () => {
        const w = mount(Stat, { props: { label: "Hours", emphasis: true }, slots: { value: "<span>128 h</span>" } });
        expect(w.get("[data-slot=stat-value]").text()).toBe("128 h");
        expect(w.get("[data-slot=stat-value]").classes()).toContain("text-3xl");
    });

    it("draws the change grey with a decorative arrow and says the trend in words", () => {
        const w = mount(Stat, { props: { label: "Backups", value: "1.2 TB", delta: "+12 %", trend: "up" } });
        const delta = w.get("[data-slot=stat-delta]");
        expect(delta.classes()).toContain("text-muted-foreground");
        expect(delta.get("svg").attributes("aria-hidden")).toBe("true");
        expect(delta.get(".sr-only").text()).toBe("Up");
        expect(delta.text()).toBe("Up +12 %");

        const down = mount(Stat, { props: { label: "Hours", value: "37 h", delta: "−3 h", trend: "down", tone: "warning" } });
        expect(down.get(".sr-only").text()).toBe("Down");
        expect(down.get("[data-slot=stat-delta]").classes()).toContain("text-warning-foreground");

        const flat = mount(Stat, { props: { label: "Hours", value: "37 h", delta: "±0" } });
        expect(flat.find("[data-slot=stat-delta] svg").exists()).toBe(false);
        expect(flat.find(".sr-only").exists()).toBe(false);
    });

    it("says the trend in the app's language", () => {
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { memento: { trend: { up: "Opp" } } } }] : p));
        try {
            expect(mount(Stat, { props: { label: "x", value: 1, delta: "+1", trend: "up" } }).get(".sr-only").text()).toBe("Opp");
        } finally {
            config.global.plugins = plugins;
        }
    });
});
