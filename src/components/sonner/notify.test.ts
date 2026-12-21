import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "vue-sonner";
import { notify, NOTIFY_LIMIT, Toaster } from ".";

// `notify` on the kit's Toaster, on a fake clock: vue-sonner times a toast with setTimeout and
// Date, and takes it out of the page 200 ms after it leaves.

const toasts = () => [...document.querySelectorAll<HTMLElement>("[data-sonner-toast]")].filter(t => t.dataset["removed"] !== "true");
const texts = () => toasts().map(t => t.querySelector("[data-title]")?.textContent?.trim());
async function settle (ms = 0) {
    await flushPromises();
    await vi.advanceTimersByTimeAsync(ms + 50);
    await flushPromises();
}

beforeEach(async () => {
    vi.useFakeTimers();
    mount(Toaster, { attachTo: document.body });
    await settle();
});
afterEach(async () => {
    notify.dismiss();
    await settle(400);
});

describe("notify", () => {
    it("keeps an error until it is closed, and lets a success go after 5 s", async () => {
        notify.error("Could not reach srv-mail-01", { description: "The server did not answer." });
        notify.success("Changes saved");
        await settle();
        expect(texts()).toEqual(["Changes saved", "Could not reach srv-mail-01"]);

        await settle(5000);
        expect(texts()).toEqual(["Could not reach srv-mail-01"]);
        await settle(60_000);
        expect(texts()).toEqual(["Could not reach srv-mail-01"]);

        // Its ✕ is the way out.
        toasts()[0]!.querySelector<HTMLButtonElement>("[data-close-button]")!.click();
        await settle(400);
        expect(toasts()).toHaveLength(0);
    });

    it("refreshes a toast raised again with the same message instead of stacking a copy", async () => {
        const first = notify.error("Could not reach srv-mail-01");
        await settle();
        const second = notify.error("Could not reach srv-mail-01");
        await settle();
        expect(second).toBe(first);
        expect(texts()).toEqual(["Could not reach srv-mail-01"]);
        expect(toast.getToasts()).toHaveLength(1);

        // The same words as a success are another toast.
        notify.success("Could not reach srv-mail-01");
        await settle();
        expect(toasts()).toHaveLength(2);
    });

    it("starts a refreshed success's clock again", async () => {
        notify.success("Backup started");
        await settle(4000);
        notify.success("Backup started");
        await settle(4000);
        expect(texts()).toEqual(["Backup started"]);
        await settle(1500);
        expect(toasts()).toHaveLength(0);
    });

    it("replaces the toast under a given id, and closes it by that id", async () => {
        const id = notify.error("The sync failed", { id: "notice" });
        await settle();
        notify.success("128 users synced", { id: "notice" });
        await settle(400);
        expect(id).toBe("notice");
        expect(texts()).toEqual(["128 users synced"]);
        // An error turned success under one id leaves by itself, as a success does.
        await settle(5000);
        expect(toasts()).toHaveLength(0);

        notify.warning("Licence renews in 3 days", { id: "notice" });
        await settle();
        notify.dismiss("notice");
        await settle(400);
        expect(toasts()).toHaveLength(0);
    });

    it(`shows at most ${NOTIFY_LIMIT}, closing the oldest that leaves by itself and keeping errors`, async () => {
        notify.error("Backup of srv-file-02 failed");
        for (const n of [1, 2, 3, 4, 5]) notify.success(`Ticket #48${n} closed`);
        await settle();
        expect(toast.getToasts()).toHaveLength(NOTIFY_LIMIT);
        expect(texts()).toEqual(["Ticket #485 closed", "Ticket #484 closed", "Ticket #483 closed", "Backup of srv-file-02 failed"]);

        // A stack of errors only: the oldest error goes.
        notify.dismiss();
        await settle(400);
        for (const n of [1, 2, 3, 4, 5]) notify.error(`srv-0${n} is down`);
        await settle();
        expect(texts()).toEqual(["srv-05 is down", "srv-04 is down", "srv-03 is down", "srv-02 is down"]);
    });

    it("gives a success an Undo that stays 10 s, takes the action back and closes", async () => {
        const restore = vi.fn();
        notify.success("Ticket #4821 archived", { undo: restore });
        await settle();
        const item = toasts()[0]!;
        expect(item.classList.contains("toast-undo")).toBe(true);
        expect(item.style.getPropertyValue("--toast-duration")).toBe("10000ms");
        const undo = item.querySelector<HTMLButtonElement>("[data-button]")!;
        expect(undo.textContent).toBe("Undo");

        await settle(6000);
        expect(toasts()).toHaveLength(1);
        undo.click();
        await settle(400);
        expect(restore).toHaveBeenCalledOnce();
        expect(toasts()).toHaveLength(0);

        // Unanswered, it goes after 10 s, without taking anything back.
        notify.success("Ticket #4822 archived", { undo: restore });
        await settle(10_000);
        expect(toasts()).toHaveLength(0);
        expect(restore).toHaveBeenCalledOnce();
    });

    it("never merges two Undo toasts: each takes back its own action", async () => {
        const first = vi.fn();
        const second = vi.fn();
        notify.success("Ticket archived", { undo: first });
        notify.success("Ticket archived", { undo: second });
        await settle();
        expect(toasts()).toHaveLength(2);
        toasts()[1]!.querySelector<HTMLButtonElement>("[data-button]")!.click();
        await settle(400);
        expect(first).toHaveBeenCalledOnce();
        expect(second).not.toHaveBeenCalled();
    });

    it("stops the clock while the focus is in the stack", async () => {
        notify.success("Changes saved");
        await settle();
        const outside = document.createElement("button");
        document.body.append(outside);
        toasts()[0]!.querySelector<HTMLButtonElement>("[data-close-button]")!.focus();
        await settle(8000);
        expect(texts()).toEqual(["Changes saved"]);

        outside.focus();
        await settle(5000);
        expect(toasts()).toHaveLength(0);
    });

    it("never takes the focus", async () => {
        const field = document.createElement("input");
        document.body.append(field);
        field.focus();
        notify.error("Could not reach srv-mail-01", { action: { label: "Try again", onClick: () => undefined } });
        notify.success("Changes saved", { undo: () => undefined });
        await settle();
        expect(document.activeElement).toBe(field);
    });

    it("is read out from the Toaster's regions: errors assertively, the rest politely, a refresh again", async () => {
        const polite = document.querySelector("[data-slot=toaster-polite]")!;
        const assertive = document.querySelector("[data-slot=toaster-assertive]")!;
        expect(polite.getAttribute("aria-live")).toBe("polite");
        expect(assertive.getAttribute("role")).toBe("alert");
        // vue-sonner's own region is off, so nothing is read twice.
        expect(document.querySelector("section[aria-label]")!.getAttribute("aria-live")).toBe("off");

        notify.success("Changes saved", { description: "The laptop policy is updated." });
        await settle();
        expect(polite.textContent?.trim()).toBe("Changes saved The laptop policy is updated.");

        notify.error("Could not reach srv-mail-01");
        await settle();
        expect(assertive.textContent?.trim()).toBe("Could not reach srv-mail-01");

        // Raised again: cleared, then said again.
        const seen: string[] = [];
        const observer = new MutationObserver(() => seen.push(assertive.textContent?.trim() ?? ""));
        observer.observe(assertive, { childList: true, characterData: true, subtree: true });
        notify.error("Could not reach srv-mail-01");
        await settle();
        observer.disconnect();
        expect(seen).toContain("");
        expect(assertive.textContent?.trim()).toBe("Could not reach srv-mail-01");
    });
});
