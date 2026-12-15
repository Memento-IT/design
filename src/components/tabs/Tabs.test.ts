import { flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from ".";

function render (lazy?: boolean) {
    return mount(defineComponent(() => () => h(Tabs, { defaultValue: "a", ...(lazy === undefined ? {} : { lazy }) }, () => [
        h(TabsList, () => [h(TabsTrigger, { value: "a" }, () => "A"), h(TabsTrigger, { value: "b" }, () => "B")]),
        h(TabsContent, { value: "a" }, () => h("input", { "data-field": "a" })),
        h(TabsContent, { value: "b" }, () => h("input", { "data-field": "b" })),
    ])), { attachTo: document.body, global: { plugins: [OpenVue] } });
}

describe("Tabs", () => {
    it("mounts only the open tab's content by default", async () => {
        const wrapper = render();
        await flushPromises();
        expect(wrapper.find("[data-field=a]").exists()).toBe(true);
        expect(wrapper.find("[data-field=b]").exists()).toBe(false);
        wrapper.unmount();
    });

    // A panel holding what a person typed keeps it while they look at another tab.
    it("keeps every panel mounted, the closed ones hidden, when not lazy", async () => {
        const wrapper = render(false);
        await flushPromises();
        const b = wrapper.find<HTMLInputElement>("[data-field=b]");
        expect(b.exists()).toBe(true);
        expect(b.isVisible()).toBe(false);
        b.element.value = "typed";
        await wrapper.findAll("[role=tab]")[1]!.trigger("click");
        await flushPromises();
        expect(wrapper.find<HTMLInputElement>("[data-field=b]").element.value).toBe("typed");
        expect(wrapper.find("[data-field=b]").isVisible()).toBe(true);
        wrapper.unmount();
    });
});
