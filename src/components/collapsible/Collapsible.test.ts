import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from ".";

const content = () => document.querySelector('[data-slot="collapsible-content"]') as HTMLElement | null;
const trigger = () => document.querySelector('[data-slot="collapsible-trigger"]') as HTMLElement;

describe("Collapsible", () => {
    it("folds open from its trigger, with aria-expanded and aria-controls, and closes again", async () => {
        mount(
            () =>
                h(Collapsible, null, () => [
                    h(CollapsibleTrigger, null, () => "Show the config"),
                    h(CollapsibleContent, { class: "pt-2" }, () => h("pre", "[runner]")),
                ]),
            { attachTo: document.body },
        );
        expect(content()).toBeNull();
        expect(trigger().tagName).toBe("BUTTON");
        expect(trigger().getAttribute("type")).toBe("button");
        expect(trigger().getAttribute("aria-expanded")).toBe("false");

        trigger().click();
        await nextTick();
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
        expect(trigger().getAttribute("aria-controls")).toBe(content()?.id);
        expect(content()?.textContent).toBe("[runner]");
        expect(content()?.hasAttribute("inert")).toBe(false);
        expect(content()?.querySelector(".pt-2")).not.toBeNull();
        expect(document.querySelector('[data-slot="collapsible"]')?.getAttribute("data-state")).toBe("open");

        trigger().click();
        await nextTick();
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        expect(content()).toBeNull();
    });

    it("keeps its state with the caller through v-model:open, and starts open from default-open", async () => {
        const open = ref(false);
        mount(
            defineComponent(() => () =>
                h(Collapsible, { "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () => [
                    h(CollapsibleTrigger, null, () => "Details"),
                    h(CollapsibleContent, null, () => "Inside"),
                ]),
            ),
            { attachTo: document.body },
        );
        trigger().click();
        await nextTick();
        expect(open.value).toBe(true);
        expect(content()?.textContent).toBe("Inside");
        open.value = false;
        await nextTick();
        expect(content()).toBeNull();
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
    });

    it("starts open from default-open; disabled does not fold", async () => {
        mount(
            () =>
                h(Collapsible, { defaultOpen: true, disabled: true }, () => [
                    h(CollapsibleTrigger, null, () => "Details"),
                    h(CollapsibleContent, null, () => "Inside"),
                ]),
            { attachTo: document.body },
        );
        expect(content()?.textContent).toBe("Inside");
        expect(trigger().hasAttribute("disabled")).toBe(true);
        trigger().click();
        await nextTick();
        expect(content()?.textContent).toBe("Inside");
    });

    it("force-mount keeps the content in the page, hidden and inert, while folded", async () => {
        mount(
            () =>
                h(Collapsible, null, () => [
                    h(CollapsibleTrigger, null, () => "Draft"),
                    h(CollapsibleContent, { forceMount: true }, () => h("textarea")),
                ]),
            { attachTo: document.body },
        );
        expect(content()).not.toBeNull();
        expect(content()?.style.display).toBe("none");
        expect(content()?.hasAttribute("inert")).toBe(true);
        trigger().click();
        await nextTick();
        expect(content()?.style.display).toBe("");
        expect(content()?.hasAttribute("inert")).toBe(false);
    });

    it("as-child lends the behaviour to the caller's own button", async () => {
        mount(
            () =>
                h(Collapsible, null, () => [
                    h(CollapsibleTrigger, { asChild: true }, () => h("button", { type: "button", id: "own" }, "Mine")),
                    h(CollapsibleContent, null, () => "Inside"),
                ]),
            { attachTo: document.body },
        );
        const own = document.getElementById("own")!;
        expect(own.getAttribute("data-slot")).toBe("collapsible-trigger");
        expect(own.querySelector("svg")).toBeNull();
        own.click();
        await nextTick();
        expect(own.getAttribute("aria-expanded")).toBe("true");
        expect(content()?.textContent).toBe("Inside");
    });
});
