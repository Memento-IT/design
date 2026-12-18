import { config, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { STATUSES, StatusDot, type Status } from ".";

// A status mark that says its state to a screen reader: an image named by the word (the label
// prop, else the app's OpenVue locale under `memento.status`, else English), or hidden when it is
// decorative. The tone is its contract too: blue at work, orange waiting on you, red broken, grey
// done or idle.

/** Mounts as an app whose OpenVue locale holds these words. */
function withLocale<T> (locale: Record<string, unknown>, run: () => T): T {
    const plugins = config.global.plugins;
    config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale }] : p));
    try {
        return run();
    } finally {
        config.global.plugins = plugins;
    }
}

const ENGLISH: Record<Status, string> = { running: "Running", waiting: "Waiting", queued: "Queued", done: "Done", failed: "Failed", blocked: "Blocked", idle: "Idle" };
const TONE: Record<Status, string> = { running: "text-info", waiting: "text-warning", queued: "text-muted-foreground", done: "text-muted-foreground", failed: "text-destructive", blocked: "text-destructive", idle: "text-muted-foreground" };

describe("StatusDot", () => {
    it("is an image named by its status in English by default, in its tone, its drawing hidden", () => {
        for (const status of STATUSES) {
            const w = mount(StatusDot, { props: { status } });
            expect(w.attributes("role")).toBe("img");
            expect(w.attributes("aria-label")).toBe(ENGLISH[status]);
            expect(w.attributes("aria-hidden")).toBeUndefined();
            expect(w.attributes("data-status")).toBe(status);
            expect(w.classes()).toContain(TONE[status]);
            // Nothing inside is read on its own: the name is the mark's.
            expect(w.text()).toBe("");
            w.unmount();
        }
    });

    it("takes its name from the label prop over every default", () => {
        const w = withLocale({ memento: { status: { failed: "Feilet" } } }, () => mount(StatusDot, { props: { status: "failed", label: "CI failing" } }));
        expect(w.attributes("aria-label")).toBe("CI failing");
    });

    it("is hidden from assistive tech, with no role or name, when decorative", () => {
        const w = mount(StatusDot, { props: { status: "failed", decorative: true } });
        expect(w.attributes("aria-hidden")).toBe("true");
        expect(w.attributes("role")).toBeUndefined();
        expect(w.attributes("aria-label")).toBeUndefined();
    });

    it("takes its word from the app's OpenVue locale, following the status, English where the locale has none", async () => {
        const w = withLocale({ memento: { status: { running: "Kjører", done: "Ferdig" } } }, () => mount(StatusDot, { props: { status: "running" } }));
        expect(w.attributes("aria-label")).toBe("Kjører");
        await w.setProps({ status: "done" });
        expect(w.attributes("aria-label")).toBe("Ferdig");
        await w.setProps({ status: "blocked" });
        expect(w.attributes("aria-label")).toBe("Blocked");
    });

    it("changes the word when the status changes", async () => {
        const w = mount(StatusDot, { props: { status: "queued" } });
        expect(w.attributes("aria-label")).toBe("Queued");
        await w.setProps({ status: "failed" });
        expect(w.attributes("aria-label")).toBe("Failed");
        expect(w.attributes("data-status")).toBe("failed");
    });

    it("spins while running, and is still with `still`", async () => {
        const w = mount(StatusDot, { props: { status: "running" } });
        expect(w.find(".animate-spin").exists()).toBe(true);
        await w.setProps({ still: true });
        expect(w.find(".animate-spin").exists()).toBe(false);
        expect(w.find("svg").attributes("aria-hidden")).toBe("true");
        expect(w.attributes("aria-label")).toBe("Running");
    });
});
