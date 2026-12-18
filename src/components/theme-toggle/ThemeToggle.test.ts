import { config, flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeToggle } from ".";
import { themeOptions, useTheme } from "../../lib/theme";

// Light / Dark / System as a named group of three toggle buttons: one pressed (the mode), one Tab
// stop on it, the arrows, Home and End moving the focus, a press setting the mode (stored, and
// `.dark` on <html>). Its words come from the props, else the app's OpenVue locale under
// `memento.theme`, else English.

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

const { mode } = useTheme();
const group = () => document.querySelector<HTMLElement>("[data-slot=theme-toggle]")!;
const buttons = () => [...group().querySelectorAll<HTMLButtonElement>("button")];
const names = () => buttons().map(b => b.getAttribute("aria-label"));
const pressed = () => buttons().filter(b => b.getAttribute("aria-pressed") === "true").map(b => b.getAttribute("aria-label"));
const stops = () => buttons().filter(b => b.tabIndex === 0).map(b => b.getAttribute("aria-label"));
const focused = () => (document.activeElement as HTMLElement | null)?.getAttribute("aria-label");
async function press (key: string) {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    await flushPromises();
    return event;
}

describe("ThemeToggle", () => {
    // The mode is shared by every caller (a module's state): each test starts from System.
    beforeEach(async () => {
        mode.value = "system";
        await flushPromises();
    });

    it("is a group named Theme of three named buttons, the mode's one pressed and the only Tab stop", async () => {
        mount(ThemeToggle, { attachTo: document.body });
        await flushPromises();
        expect(group().getAttribute("role")).toBe("group");
        expect(group().getAttribute("aria-label")).toBe("Theme");
        expect(names()).toEqual(["System theme", "Light theme", "Dark theme"]);
        expect(pressed()).toEqual(["System theme"]);
        expect(stops()).toEqual(["System theme"]);
        expect(buttons()[0]!.dataset["state"]).toBe("on");
        expect(buttons()[1]!.dataset["state"]).toBe("off");
    });

    it("sets the mode on a press: stored, applied to <html>, and the Tab stop follows", async () => {
        mount(ThemeToggle, { attachTo: document.body });
        await flushPromises();
        buttons()[2]!.click();
        await flushPromises();
        expect(mode.value).toBe("dark");
        expect(localStorage.getItem(themeOptions().storageKey)).toBe("dark");
        expect(document.documentElement.classList.contains("dark")).toBe(true);
        expect(pressed()).toEqual(["Dark theme"]);
        expect(stops()).toEqual(["Dark theme"]);

        buttons()[1]!.click();
        await flushPromises();
        expect(mode.value).toBe("light");
        expect(document.documentElement.classList.contains("dark")).toBe(false);
    });

    it("keeps the pressed button on when it is pressed again", async () => {
        mount(ThemeToggle, { attachTo: document.body });
        await flushPromises();
        buttons()[0]!.click();
        await flushPromises();
        expect(mode.value).toBe("system");
        expect(pressed()).toEqual(["System theme"]);
    });

    it("follows the mode when something else sets it", async () => {
        mount(ThemeToggle, { attachTo: document.body });
        await flushPromises();
        mode.value = "light";
        await flushPromises();
        expect(pressed()).toEqual(["Light theme"]);
        expect(stops()).toEqual(["Light theme"]);
    });

    it("moves the focus with the arrows, wrapping round, and with Home and End, without setting the mode", async () => {
        mount(ThemeToggle, { attachTo: document.body });
        await flushPromises();
        buttons()[0]!.focus();
        expect((await press("ArrowRight")).defaultPrevented).toBe(true);
        expect(focused()).toBe("Light theme");
        await press("ArrowDown");
        expect(focused()).toBe("Dark theme");
        await press("ArrowRight");
        expect(focused()).toBe("System theme");
        await press("ArrowLeft");
        expect(focused()).toBe("Dark theme");
        await press("ArrowUp");
        expect(focused()).toBe("Light theme");
        await press("Home");
        expect(focused()).toBe("System theme");
        await press("End");
        expect(focused()).toBe("Dark theme");
        expect(mode.value).toBe("system");
        expect((await press("a")).defaultPrevented).toBe(false);
    });

    it("takes its words from the props", async () => {
        mount(ThemeToggle, { props: { label: "Tema", systemLabel: "System", lightLabel: "Lyst", darkLabel: "Mørkt" }, attachTo: document.body });
        await flushPromises();
        expect(group().getAttribute("aria-label")).toBe("Tema");
        expect(names()).toEqual(["System", "Lyst", "Mørkt"]);
    });

    it("takes its words from the app's OpenVue locale, English where it has none, a prop over both", async () => {
        withLocale({ memento: { theme: { label: "Tema", light: "Lyst tema", dark: "Mørkt tema" } } }, () =>
            mount(ThemeToggle, { props: { darkLabel: "Mørk" }, attachTo: document.body }));
        await flushPromises();
        expect(group().getAttribute("aria-label")).toBe("Tema");
        expect(names()).toEqual(["System theme", "Lyst tema", "Mørk"]);
    });
});
