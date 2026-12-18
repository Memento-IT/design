import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { ListSection } from ".";

describe("ListSection", () => {
    it("folds its rows from the button in its heading, with aria-expanded and aria-controls", async () => {
        const wrapper = mount(ListSection, {
            props: { title: "In progress", count: 3, why: "Atlas is on them" },
            slots: { default: () => h("div", { class: "rows" }, "Migrate mailboxes"), actions: () => h("button", "Refresh") },
            attachTo: document.body,
        });
        const section = wrapper.get('[data-slot="list-section"]');
        expect(section.element.tagName).toBe("SECTION");
        expect(section.attributes("data-group")).toBe("In progress");
        expect(section.classes()).not.toContain("mb-6");
        const button = wrapper.get("h2 > button");
        expect(button.text()).toContain("In progress");
        expect(wrapper.get('[data-testid="group-count"]').text()).toBe("3");
        expect(button.attributes("aria-expanded")).toBe("true");
        const panel = wrapper.get('[data-slot="collapsible-content"]');
        expect(button.attributes("aria-controls")).toBe(panel.attributes("id"));
        expect(panel.text()).toBe("Migrate mailboxes");

        await button.trigger("click");
        expect(button.attributes("aria-expanded")).toBe("false");
        expect(wrapper.find('[data-slot="collapsible-content"]').exists()).toBe(false);
        expect(wrapper.emitted("update:open")).toEqual([[false]]);
        expect(wrapper.find("h2").text()).not.toContain("Atlas is on them");
    });

    it("follows v-model:open", async () => {
        const open = ref(false);
        mount(
            defineComponent(() => () =>
                h(ListSection, { "title": "Done this week", "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () => "Printer"),
            ),
            { attachTo: document.body },
        );
        const button = document.querySelector("h2 > button") as HTMLElement;
        expect(document.querySelector('[data-slot="collapsible-content"]')).toBeNull();
        button.click();
        await nextTick();
        expect(open.value).toBe(true);
        expect(document.querySelector('[data-slot="collapsible-content"]')?.textContent).toBe("Printer");
        open.value = false;
        await nextTick();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });
});
