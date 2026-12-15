import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it, vi } from "vitest";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogTitle } from ".";

function deferred () {
    let resolve!: () => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<void>((yes, no) => {
        resolve = yes;
        reject = no;
    });
    return { promise, resolve, reject };
}

function openAlert (onClick: () => unknown) {
    const open = ref(true);
    mount(defineComponent(() => () =>
        h(AlertDialog, { "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () =>
            h(AlertDialogContent, null, () => [
                h(AlertDialogTitle, null, () => "Delete srv-fjord-01?"),
                h(AlertDialogFooter, null, () => [
                    h(AlertDialogCancel, null, () => "Cancel"),
                    h(AlertDialogAction, { onClick }, () => "Delete"),
                ]),
            ])),
    ), { attachTo: document.body });
    return open;
}
const action = () => document.querySelector<HTMLButtonElement>("[data-slot=alert-dialog-action]")!;
const cancel = () => document.querySelector<HTMLButtonElement>("[data-slot=alert-dialog-cancel]")!;

describe("AlertDialogAction", () => {
    it("closes after a plain handler", async () => {
        const onClick = vi.fn();
        const open = openAlert(onClick);
        await flushPromises();
        action().click();
        await flushPromises();
        expect(onClick).toHaveBeenCalledOnce();
        expect(open.value).toBe(false);
    });

    it("waits for a promise: busy, one press, Escape and the cancel do nothing; open on failure, closed on success", async () => {
        let work = deferred();
        const onClick = vi.fn(() => work.promise);
        const open = openAlert(onClick);
        await flushPromises();

        action().focus();
        action().click();
        await flushPromises();
        expect(open.value).toBe(true);
        expect(action().getAttribute("aria-busy")).toBe("true");
        expect(document.activeElement).toBe(action());
        action().click();
        expect(onClick).toHaveBeenCalledOnce();
        const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        action().dispatchEvent(escape);
        cancel().click();
        await flushPromises();
        expect(open.value).toBe(true);
        expect(cancel().getAttribute("aria-disabled")).toBe("true");

        // Failed: still open, pressable again, so the app can show its error and the reader retry.
        work.reject(new Error("srv-fjord-01 is in use"));
        await flushPromises();
        expect(open.value).toBe(true);
        expect(action().hasAttribute("aria-busy")).toBe(false);

        work = deferred();
        action().click();
        await flushPromises();
        expect(onClick).toHaveBeenCalledTimes(2);
        work.resolve();
        await flushPromises();
        expect(open.value).toBe(false);
    });
});
