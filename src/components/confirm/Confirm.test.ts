import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it, vi } from "vitest";
import { ConfirmHost, useConfirm } from ".";

// What ConfirmHost adds to AlertDialog: a question asked from code, answered as a promise, one at
// a time, the focus going back to what had it after each.

function mountHost (props: { cancelLabel: string } = { cancelLabel: "Cancel" }) {
    return mount(
        defineComponent(() => () => [
            h("button", { type: "button", id: "opener" }, "Delete"),
            h(ConfirmHost, props, { details: ({ options }: { options: { data?: unknown } }) => (options.data ? h("p", { id: "details" }, String(options.data)) : null) }),
        ]),
        { attachTo: document.body },
    );
}

const dialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]:not([aria-hidden="true"])');
const button = (text: string) => [...dialog()!.querySelectorAll("button")].find(b => b.textContent?.trim() === text)!;
const settle = async () => {
    await flushPromises();
    await flushPromises();
};

async function ask (options: Parameters<ReturnType<typeof useConfirm>>[0]) {
    const answer = useConfirm()(options);
    await settle();
    return answer;
}

describe("ConfirmHost and useConfirm", () => {
    it("asks in an alert dialog and resolves true when confirmed", async () => {
        mountHost();
        const answer = ask({ title: "Delete Ingrid Berg?", description: "Her mailbox is removed.", confirmLabel: "Delete the user" });
        await settle();
        const panel = dialog()!;
        expect(panel.getAttribute("aria-modal") ?? "true").toBe("true");
        expect(document.getElementById(panel.getAttribute("aria-labelledby")!)?.textContent).toBe("Delete Ingrid Berg?");
        expect(document.getElementById(panel.getAttribute("aria-describedby")!)?.textContent?.trim()).toBe("Her mailbox is removed.");
        // The safe answer has the focus.
        expect(document.activeElement?.textContent?.trim()).toBe("Cancel");

        button("Delete the user").click();
        expect(await answer).toBe(true);
        await settle();
        expect(dialog()).toBeNull();
    });

    it("resolves false on the cancel, and on Escape", async () => {
        mountHost();
        const first = ask({ title: "Restart srv-fjord-01?", confirmLabel: "Restart", cancelLabel: "Not now" });
        await settle();
        button("Not now").click();
        expect(await first).toBe(false);
        await settle();

        const second = ask({ title: "Restart srv-fjord-01?", confirmLabel: "Restart" });
        await settle();
        document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        expect(await second).toBe(false);
    });

    it("draws the confirm button red when the answer is destructive, blue otherwise", async () => {
        mountHost();
        const red = ask({ title: "Revoke the licence?", confirmLabel: "Revoke", destructive: true });
        await settle();
        expect(button("Revoke").getAttribute("data-variant")).toBe("destructive");
        expect(button("Revoke").className).toContain("bg-destructive");
        button("Revoke").click();
        await red;
        await settle();

        const blue = ask({ title: "Publish the report?", confirmLabel: "Publish" });
        await settle();
        expect(button("Publish").getAttribute("data-variant")).toBe("default");
        expect(button("Publish").className).toContain("bg-primary");
        button("Publish").click();
        await blue;
    });

    it("waits for the question's action: true once it resolves, still open when it fails", async () => {
        mountHost();
        let fail = true;
        const action = vi.fn(() => (fail ? Promise.reject(new Error("offline")) : Promise.resolve()));
        const answer = ask({ title: "Delete Ingrid Berg?", confirmLabel: "Delete the user", action });
        await settle();
        button("Delete the user").click();
        await settle();
        expect(action).toHaveBeenCalledOnce();
        expect(dialog()).not.toBeNull();
        fail = false;
        button("Delete the user").click();
        expect(await answer).toBe(true);
        expect(action).toHaveBeenCalledTimes(2);
    });

    it("queues a question asked while one is open, and opens it once the first is answered", async () => {
        mountHost();
        const first = ask({ title: "First?", confirmLabel: "Yes" });
        const second = ask({ title: "Second?", confirmLabel: "Yes" });
        await settle();
        expect(document.querySelectorAll('[role="alertdialog"]')).toHaveLength(1);
        expect(dialog()!.textContent).toContain("First?");

        button("Yes").click();
        expect(await first).toBe(true);
        await settle();
        expect(dialog()!.textContent).toContain("Second?");
        button("Cancel").click();
        expect(await second).toBe(false);
    });

    it("gives the focus back to what had it, after a queued question too", async () => {
        mountHost();
        const opener = document.getElementById("opener")!;
        opener.focus();
        const first = ask({ title: "First?", confirmLabel: "Yes" });
        const second = ask({ title: "Second?", confirmLabel: "Yes" });
        await settle();
        expect(document.activeElement).not.toBe(opener);

        button("Yes").click();
        await first;
        await settle();
        expect(dialog()!.textContent).toContain("Second?");
        button("Yes").click();
        await second;
        await settle();
        expect(document.activeElement).toBe(opener);
    });

    it("draws the app's details from a question's data", async () => {
        mountHost();
        const answer = ask({ title: "Archive the laptop?", confirmLabel: "Archive", data: "LT-0042 · Ingrid Berg" });
        await settle();
        expect(dialog()!.querySelector("#details")?.textContent).toBe("LT-0042 · Ingrid Berg");
        button("Cancel").click();
        await answer;
    });

    it("draws with one host only, and answers no when the last host goes", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const a = mountHost();
        mountHost();
        const answer = ask({ title: "Once?", confirmLabel: "Yes" });
        await settle();
        expect(document.querySelectorAll('[role="alertdialog"]')).toHaveLength(1);
        a.unmount();
        expect(await answer).toBe(false);
        expect(warn).not.toHaveBeenCalled();
    });

    it("warns when asked with no host mounted", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const answer = useConfirm()({ title: "Anyone?", confirmLabel: "Yes" });
        expect(warn).toHaveBeenCalledOnce();
        const host = mountHost();
        await settle();
        button("Yes").click();
        expect(await answer).toBe(true);
        host.unmount();
    });
});
