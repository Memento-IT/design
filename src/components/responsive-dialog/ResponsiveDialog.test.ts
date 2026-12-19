import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { setViewport } from "../../../test/viewport";
import { handleBackButton, ResponsiveDialog, useResponsiveDialog, type ResponsiveDialogApi } from ".";

const panel = () => document.querySelector<HTMLElement>("[role=dialog]");
const byslot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

async function settle () {
    await nextTick();
    await nextTick();
    await flushPromises();
}

function open (props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
    const isOpen = ref(true);
    const updates: boolean[] = [];
    const wrapper = mount(
        defineComponent(() => () =>
            h(ResponsiveDialog, {
                "title": "Rename the server",
                "description": "FJ-FILE-01, Fjord Logistikk AS",
                "open": isOpen.value,
                "onUpdate:open": (v: boolean) => { updates.push(v); isOpen.value = v; },
                ...props,
            }, { default: () => h("input", { id: "name" }), ...slots })),
        { attachTo: document.body },
    );
    return { isOpen, updates, unmount: () => wrapper.unmount() };
}

describe("ResponsiveDialog", () => {
    it("is a bottom sheet on a phone and a centred dialog on a desktop, following the window", async () => {
        setViewport("phone");
        open();
        await settle();
        expect(panel()?.dataset.variant).toBe("sheet");
        expect(panel()?.dataset.side).toBe("bottom");
        expect(byslot("sheet-handle")).not.toBeNull();

        setViewport("desktop");
        await settle();
        expect(panel()?.dataset.variant).toBe("dialog");
        expect(panel()?.dataset.slot).toBe("dialog-content");
        expect(byslot("sheet-handle")).toBeNull();
    });

    it("leaves room at the top of its scrolling body, so a field there keeps its border and focus ring", async () => {
        for (const viewport of ["phone", "desktop"] as const) {
            setViewport(viewport);
            const { unmount } = open();
            await settle();
            // A scroll box clips at its padding edge: a 3 px ring needs the padding to show.
            expect(byslot("responsive-dialog-body")?.className.split(/\s+/)).toContain("pt-1");
            unmount();
            await settle();
        }
    });

    it("is a sheet from the side on a desktop when asked, at its own breakpoint", async () => {
        const first = open({ desktop: "sheet", side: "left" });
        await settle();
        expect(panel()?.dataset.variant).toBe("drawer");
        expect(panel()?.dataset.side).toBe("left");

        first.unmount();
        open({ breakpoint: 1440 });
        await settle();
        expect(panel()?.dataset.variant).toBe("sheet");
    });

    it("is named by its title and described by its description", async () => {
        open();
        await settle();
        const p = panel()!;
        expect(document.getElementById(p.getAttribute("aria-labelledby")!)?.textContent).toContain("Rename the server");
        expect(document.getElementById(p.getAttribute("aria-describedby")!)?.textContent).toContain("FJ-FILE-01");
    });

    it("asks beforeClose on the ✕ and on Escape, and stays open when refused", async () => {
        let allow = false;
        let asked = 0;
        const { updates } = open({ beforeClose: () => { asked++; return allow; } });
        await settle();
        byslot("responsive-dialog-close")!.click();
        await settle();
        panel()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await settle();
        expect(asked).toBe(2);
        expect(updates).toEqual([]);
        expect(panel()).not.toBeNull();

        allow = true;
        byslot("responsive-dialog-close")!.click();
        await settle();
        expect(updates).toEqual([false]);
    });

    it("waits for a beforeClose that answers later, and asks once at a time", async () => {
        let answer: (ok: boolean) => void = () => {};
        let asked = 0;
        const { updates } = open({ beforeClose: () => { asked++; return new Promise<boolean>(r => (answer = r)); } });
        await settle();
        byslot("responsive-dialog-close")!.click();
        byslot("responsive-dialog-close")!.click();
        await settle();
        expect(asked).toBe(1);
        expect(updates).toEqual([]);
        answer(true);
        await settle();
        expect(updates).toEqual([false]);
    });

    it("keeps a dragged phone sheet open when refused: it springs back", async () => {
        setViewport("phone");
        const { updates } = open({ beforeClose: () => false });
        await settle();
        const p = panel()!;
        Object.defineProperty(p, "offsetHeight", { configurable: true, value: 600 });
        const header = byslot("sheet-header")!;
        const fire = (type: string, y: number, t: number) => {
            const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientY: y, pointerId: 1, pointerType: "touch", isPrimary: true });
            Object.defineProperty(e, "timeStamp", { value: t });
            header.dispatchEvent(e);
        };
        fire("pointerdown", 100, 0);
        for (let i = 1; i <= 10; i++) fire("pointermove", 100 + 30 * i, 100 * i);
        fire("pointerup", 400, 1000);
        await settle();
        expect(updates).toEqual([]);
        expect(p.isConnected).toBe(true);
        expect(p.style.transform).toBe("");
    });

    it("takes the phone's back button while open, asking first, and lets it go when closed", async () => {
        expect(handleBackButton()).toBe(false);
        const { isOpen } = open();
        await settle();
        expect(handleBackButton()).toBe(true);
        await settle();
        expect(isOpen.value).toBe(false);
        expect(handleBackButton()).toBe(false);
    });

    it("closes from the footer through beforeClose, and draws the footer last", async () => {
        let asked = 0;
        const { updates } = open({ beforeClose: () => { asked++; return true; } }, {
            footer: (({ close }: { close: () => void }) => h("button", { id: "cancel", onClick: close }, "Cancel")) as () => unknown,
        });
        await settle();
        expect(byslot("responsive-dialog-footer")?.contains(document.getElementById("cancel"))).toBe(true);
        document.getElementById("cancel")!.click();
        await settle();
        expect(asked).toBe(1);
        expect(updates).toEqual([false]);
    });

    it("takes its desktop width from the size, the dialog's and the side sheet's, not the phone's", async () => {
        const first = open();
        await settle();
        expect(panel()?.dataset.size).toBe("md");
        expect(panel()?.classList).toContain("w-128");

        first.unmount();
        const second = open({ size: "xl", desktop: "sheet" });
        await settle();
        expect(panel()?.dataset.size).toBe("xl");
        expect(panel()?.classList).toContain("w-224");
        expect(panel()?.classList).toContain("sm:max-w-[calc(100%-2rem)]");
        expect(panel()?.classList).not.toContain("w-3/4");

        second.unmount();
        setViewport("phone");
        open({ size: "sm" });
        await settle();
        expect(panel()?.dataset.size).toBe("sm");
        expect(panel()?.classList).not.toContain("w-104");
    });

    it("when not dismissable, has no ✕ and stays open on Escape, a press beside it and the back button", async () => {
        let asked = 0;
        const { isOpen, updates } = open({ dismissable: false, beforeClose: () => { asked++; return true; } }, {
            footer: (({ close }: { close: () => void }) => h("button", { id: "done", onClick: close }, "Done")) as () => unknown,
        });
        await settle();
        expect(byslot("responsive-dialog-close")).toBeNull();
        panel()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        await settle();
        const mask = byslot("dialog-overlay")!;
        mask.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
        await settle();
        expect(handleBackButton()).toBe(true);
        await settle();
        expect(updates).toEqual([]);
        expect(isOpen.value).toBe(true);
        expect(panel()).not.toBeNull();

        document.getElementById("done")!.click();
        await settle();
        expect(asked).toBe(1);
        expect(updates).toEqual([false]);
        expect(handleBackButton()).toBe(false);
    });

    it("when not dismissable, hides the phone sheet's handle and a drag down only gives", async () => {
        setViewport("phone");
        const { updates } = open({ dismissable: false });
        await settle();
        const p = panel()!;
        expect(p.classList).toContain("[&>[data-slot=sheet-handle]]:hidden");
        Object.defineProperty(p, "offsetHeight", { configurable: true, value: 600 });
        const header = byslot("sheet-header")!;
        const fire = (type: string, y: number, t: number) => {
            const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientY: y, pointerId: 1, pointerType: "touch", isPrimary: true });
            Object.defineProperty(e, "timeStamp", { value: t });
            header.dispatchEvent(e);
        };
        fire("pointerdown", 100, 0);
        for (let i = 1; i <= 10; i++) fire("pointermove", 100 + 30 * i, 100 * i);
        fire("pointerup", 400, 1000);
        await settle();
        expect(updates).toEqual([]);
        expect(p.isConnected).toBe(true);
    });

    it("gives the focus to returnFocus's element on closing, not to the opener", async () => {
        const opener = document.createElement("button");
        const row = document.createElement("button");
        document.body.append(opener, row);
        opener.focus();
        let asked = 0;
        const { isOpen } = open({ returnFocus: () => { asked++; return row; } });
        await settle();
        expect(panel()?.contains(document.activeElement)).toBe(true);
        byslot("responsive-dialog-close")!.click();
        await settle();
        expect(isOpen.value).toBe(false);
        expect(asked).toBe(1);
        expect(document.activeElement).toBe(row);
        opener.remove();
        row.remove();
    });

    it("gives the focus back to the opener when returnFocus has nothing, and leaves a focus placed on purpose", async () => {
        const opener = document.createElement("button");
        const elsewhere = document.createElement("input");
        document.body.append(opener, elsewhere);
        opener.focus();
        const first = open({ returnFocus: () => null });
        await settle();
        byslot("responsive-dialog-close")!.click();
        await settle();
        expect(document.activeElement).toBe(opener);
        first.unmount();

        const row = document.createElement("button");
        document.body.append(row);
        const { isOpen } = open({ returnFocus: () => row });
        await settle();
        elsewhere.focus();
        isOpen.value = false;
        await settle();
        expect(document.activeElement).toBe(elsewhere);
        for (const el of [opener, elsewhere, row]) el.remove();
    });

    it("gives the first focus to a field that asks for it", async () => {
        open({}, { default: () => [h("button", { id: "first" }, "First"), h("input", { id: "wanted", autofocus: true })] });
        await settle();
        expect(document.activeElement?.id).toBe("wanted");
    });
});

describe("ResponsiveDialog's panel stack", () => {
    const Picker = defineComponent({
        props: { companies: { type: Array, required: true } },
        emits: ["pick"],
        setup: (props, { emit }) => () => h("ul", (props.companies as string[]).map(c => h("li", h("button", { onClick: () => emit("pick", c) }, c)))),
    });

    it("pushes a panel with a back button and its own title, keeps the content under it, and steps back", async () => {
        let api: ResponsiveDialogApi | undefined;
        const picked = ref("");
        const Content = defineComponent(() => {
            api = useResponsiveDialog();
            return () => h("div", [
                h("input", { id: "note" }),
                h("button", {
                    id: "choose",
                    onClick: () => api!.push({
                        title: "Company",
                        component: Picker,
                        props: { companies: ["Fjord Logistikk AS", "Bergen Bygg AS"], onPick: (c: string) => { picked.value = c; api!.pop(); } },
                    }),
                }, picked.value || "Choose"),
            ]);
        });
        open({}, { default: () => h(Content), footer: () => h("button", { id: "save" }, "Save") });
        await settle();
        expect(api?.variant.value).toBe("dialog");
        (document.getElementById("note") as HTMLInputElement).value = "typed";
        document.getElementById("choose")!.focus();
        document.getElementById("choose")!.click();
        await settle();

        expect(byslot("responsive-dialog-back")?.textContent).toBe("Back");
        expect(document.getElementById(panel()!.getAttribute("aria-labelledby")!)?.textContent?.trim()).toBe("Company");
        expect(byslot("responsive-dialog-footer")?.style.display).toBe("none");
        expect(byslot("responsive-dialog-frame")?.contains(document.activeElement)).toBe(true);

        [...byslot("responsive-dialog-frame")!.querySelectorAll("button")].find(b => b.textContent === "Bergen Bygg AS")!.click();
        await settle();
        expect(byslot("responsive-dialog-frame")).toBeNull();
        expect(byslot("responsive-dialog-back")).toBeNull();
        expect((document.getElementById("note") as HTMLInputElement).value).toBe("typed");
        expect(document.getElementById("choose")?.textContent).toBe("Bergen Bygg AS");
        expect(document.activeElement?.id).toBe("choose");
        expect(byslot("responsive-dialog-footer")?.style.display).toBe("");
    });

    it("steps out of a pushed panel on the phone's back button before it closes", async () => {
        let api: ResponsiveDialogApi | undefined;
        const Content = defineComponent(() => {
            api = useResponsiveDialog();
            return () => h("p", "Body");
        });
        const { isOpen } = open({}, { default: () => h(Content) });
        await settle();
        api!.push({ title: "Company", component: Picker, props: { companies: [] } });
        await settle();
        expect(handleBackButton()).toBe(true);
        await settle();
        expect(api!.frames.value).toHaveLength(0);
        expect(isOpen.value).toBe(true);
        handleBackButton();
        await settle();
        expect(isOpen.value).toBe(false);
    });

    it("is not there outside a ResponsiveDialog", () => {
        let api: ResponsiveDialogApi | undefined = {} as ResponsiveDialogApi;
        mount(defineComponent(() => {
            api = useResponsiveDialog();
            return () => null;
        }));
        expect(api).toBeUndefined();
    });
});
