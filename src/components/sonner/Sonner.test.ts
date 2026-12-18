import { flushPromises, mount } from "@vue/test-utils";
import { toast } from "vue-sonner";
import { describe, expect, it } from "vitest";
import { Toaster } from ".";

// The kit's Toaster around vue-sonner: a `toast()` call anywhere shows in it, in the page's theme.
// Its place on the stacking scale (`--z-toast`) is CSS, which happy-dom does not apply: not tested.

async function settle () {
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 0));
    await flushPromises();
}
const toasts = () => [...document.querySelectorAll<HTMLElement>("[data-sonner-toast]")];

describe("Toaster", () => {
    it("shows a toast() call as a toast, in a labelled notifications region", async () => {
        mount(Toaster, { attachTo: document.body });
        await settle();
        toast("Saved", { description: "The server was renamed." });
        await settle();
        expect(toasts()).toHaveLength(1);
        expect(toasts()[0]!.textContent).toContain("Saved");
        expect(toasts()[0]!.textContent).toContain("The server was renamed.");
        expect(document.querySelector("section[aria-label]")?.getAttribute("aria-label")).toMatch(/Notifications/);
        toast.dismiss();
    });

    it("follows the page's theme, unless one is given", async () => {
        document.documentElement.classList.add("dark");
        const w = mount(Toaster, { attachTo: document.body });
        await settle();
        toast("Hello");
        await settle();
        const toaster = () => document.querySelector<HTMLElement>("[data-sonner-toaster]")!;
        expect(toaster().dataset["sonnerTheme"]).toBe("dark");
        document.documentElement.classList.remove("dark");
        await settle();
        expect(toaster().dataset["sonnerTheme"]).toBe("light");
        await w.setProps({ theme: "dark" });
        expect(toaster().dataset["sonnerTheme"]).toBe("dark");
        toast.dismiss();
    });
});
