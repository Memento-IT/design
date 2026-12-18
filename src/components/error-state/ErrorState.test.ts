import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { h } from "vue";
import { ErrorState } from ".";

describe("ErrorState", () => {
    it("is an alert saying what did not load and why", () => {
        const w = mount(ErrorState, { props: { title: "The servers did not load", description: "The server did not answer." } });
        expect(w.attributes("role")).toBe("alert");
        expect(w.attributes("data-variant")).toBe("block");
        expect(w.get("[data-slot=error-state-title]").text()).toBe("The servers did not load");
        expect(w.get("[data-slot=error-state-description]").text()).toBe("The server did not answer.");
        expect(w.get("[data-slot=error-state-icon]").attributes("aria-hidden")).toBe("true");
    });

    it("offers to try again only when someone listens, and emits retry", async () => {
        expect(mount(ErrorState, { props: { title: "x" } }).find("button").exists()).toBe(false);
        expect(mount(ErrorState, { props: { title: "x", retryable: true } }).find("button").exists()).toBe(true);

        const w = mount(ErrorState, { props: { title: "x", onRetry: () => undefined } });
        const button = w.get("button");
        expect(button.text()).toBe("Try again");
        await button.trigger("click");
        expect(w.emitted("retry")).toHaveLength(1);
    });

    it("spins the button while retrying and swallows a second press", async () => {
        const w = mount(ErrorState, { props: { title: "x", retrying: true, onRetry: () => undefined } });
        const button = w.get("button");
        expect(button.attributes("aria-busy")).toBe("true");
        expect(button.find("[data-testid=button-spinner]").exists()).toBe(true);
        await button.trigger("click");
        expect(w.emitted("retry")).toBeUndefined();
    });

    it("takes the button's word from the app's locale, and extra actions", () => {
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { memento: { retry: "Prøv igjen" } } }] : p));
        try {
            const w = mount(ErrorState, { props: { title: "x", variant: "inline", onRetry: () => undefined }, slots: { actions: () => h("a", { href: "#status" }, "Status page") } });
            expect(w.attributes("role")).toBe("alert");
            expect(w.attributes("data-variant")).toBe("inline");
            expect(w.get("[data-slot=status-dot]").attributes("data-status")).toBe("failed");
            expect(w.get("button").text()).toBe("Prøv igjen");
            expect(w.get("[data-slot=error-state-actions] a").text()).toBe("Status page");
        } finally {
            config.global.plugins = plugins;
        }
    });
});
