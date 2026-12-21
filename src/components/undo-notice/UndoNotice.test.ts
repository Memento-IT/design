import { config, flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it, vi } from "vitest";
import { UndoNotice } from ".";
import { NOTIFY_UNDO_DURATION } from "../sonner";

function open (props: Record<string, unknown> = {}) {
    return mount(UndoNotice, {
        props: { "open": true, "message": "Ticket #4821 archived", "onUpdate:open": () => undefined, ...props },
        attachTo: document.body,
    });
}

describe("UndoNotice", () => {
    it("says what was done in a live region that stays in the page, with Undo and a countdown", async () => {
        const w = mount(UndoNotice, { props: { open: false, message: "Ticket #4821 archived" } });
        const region = w.get("[data-slot=undo-notice-region]");
        expect(region.attributes("role")).toBe("status");
        expect(region.attributes("aria-live")).toBe("polite");
        expect(w.find("[data-slot=undo-notice]").exists()).toBe(false);

        await w.setProps({ open: true });
        expect(w.get("[data-slot=undo-notice-message]").text()).toBe("Ticket #4821 archived");
        expect(w.get("[data-slot=undo-notice-undo]").text()).toBe("Undo");
        const bar = w.get("[data-slot=undo-notice-countdown]");
        expect(bar.attributes("style")).toContain(`animation-duration: ${NOTIFY_UNDO_DURATION}ms`);
        expect(bar.attributes("aria-hidden")).toBe("true");
        expect(bar.attributes("data-keep-motion")).toBe("");
    });

    it("calls back on Undo and closes", async () => {
        const onUndo = vi.fn();
        const w = open({ onUndo });
        await w.get("[data-slot=undo-notice-undo]").trigger("click");
        expect(onUndo).toHaveBeenCalledOnce();
        expect(w.emitted("update:open")).toEqual([[false]]);
    });

    it("lapses after its time, unanswered", async () => {
        vi.useFakeTimers();
        const onUndo = vi.fn();
        const w = open({ onUndo, timeout: 8000 });
        vi.advanceTimersByTime(7900);
        expect(w.emitted("expire")).toBeUndefined();
        vi.advanceTimersByTime(200);
        expect(w.emitted("expire")).toHaveLength(1);
        expect(w.emitted("update:open")).toEqual([[false]]);
        expect(onUndo).not.toHaveBeenCalled();
    });

    it("stops its clock and its bar while the focus or the pointer is on it, then goes on with what was left", async () => {
        vi.useFakeTimers();
        const w = open({ timeout: 10_000 });
        vi.advanceTimersByTime(4000);
        (w.get("[data-slot=undo-notice-undo]").element as HTMLElement).focus();
        await flushPromises();
        expect(w.get("[data-slot=undo-notice-countdown]").attributes("style")).toContain("animation-play-state: paused");
        vi.advanceTimersByTime(30_000);
        expect(w.emitted("expire")).toBeUndefined();

        (document.activeElement as HTMLElement).blur();
        await w.get("[data-slot=undo-notice]").trigger("pointerenter");
        vi.advanceTimersByTime(30_000);
        expect(w.emitted("expire")).toBeUndefined();

        await w.get("[data-slot=undo-notice]").trigger("pointerleave");
        expect(w.get("[data-slot=undo-notice-countdown]").attributes("style")).toContain("animation-play-state: running");
        vi.advanceTimersByTime(5900);
        expect(w.emitted("expire")).toBeUndefined();
        vi.advanceTimersByTime(200);
        expect(w.emitted("expire")).toHaveLength(1);
    });

    it("starts again in full for a new message", async () => {
        vi.useFakeTimers();
        const w = open({ timeout: 10_000 });
        const before = w.get("[data-slot=undo-notice-countdown]").element;
        vi.advanceTimersByTime(8000);
        await w.setProps({ message: "Ticket #4822 archived" });
        // A new bar, from full.
        expect(w.get("[data-slot=undo-notice-countdown]").element).not.toBe(before);
        vi.advanceTimersByTime(9000);
        expect(w.emitted("expire")).toBeUndefined();
        vi.advanceTimersByTime(1100);
        expect(w.emitted("expire")).toHaveLength(1);
    });

    it("stays until answered with no timeout, and closes from its second button", async () => {
        vi.useFakeTimers();
        const w = open({ timeout: 0, dismissLabel: "Keep it" });
        expect(w.find("[data-slot=undo-notice-countdown]").exists()).toBe(false);
        vi.advanceTimersByTime(600_000);
        expect(w.emitted("expire")).toBeUndefined();
        await w.get("[data-slot=undo-notice-dismiss]").trigger("click");
        expect(w.emitted("dismiss")).toHaveLength(1);
        expect(w.emitted("update:open")).toEqual([[false]]);
    });

    it("puts the focus on Undo when asked, and takes its word from the app's locale", async () => {
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { memento: { undo: "Angre" } } }] : p));
        try {
            const w = open({ live: false });
            expect(w.get("[data-slot=undo-notice-region]").attributes("aria-live")).toBeUndefined();
            expect(w.get("[data-slot=undo-notice-undo]").text()).toBe("Angre");
            await (w.vm as unknown as { focus: () => Promise<void> }).focus();
            expect(document.activeElement).toBe(w.get("[data-slot=undo-notice-undo]").element);
        } finally {
            config.global.plugins = plugins;
        }
    });
});
