import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { createMemoryHistory, createRouter, RouterLink } from "vue-router";
import { describe, expect, it } from "vitest";
import { setViewport } from "../../../test/viewport";
import {
    Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarInset, SidebarMenu,
    SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from ".";

async function settle () {
    await nextTick();
    await nextTick();
    await flushPromises();
}

const PAGES = [["/servers", "Servers", 12], ["/laptops", "Laptops", undefined], ["/licences", "Licences", 3]] as const;

function shell (current: string, extra: { open?: ReturnType<typeof ref<boolean>>; router?: ReturnType<typeof createRouter> } = {}) {
    const open = extra.open ?? ref(false);
    return mount(
        defineComponent(() => () =>
            h(SidebarProvider, { "open": open.value, "onUpdate:open": (v: boolean) => (open.value = v) }, () => [
                h(Sidebar, null, () =>
                    h(SidebarContent, null, () =>
                        h(SidebarGroup, null, () => [
                            h(SidebarGroupLabel, null, () => "Devices"),
                            h(SidebarMenu, null, () => PAGES.map(([to, label, count]) =>
                                h(SidebarMenuItem, { key: to }, () =>
                                    extra.router
                                        ? h(SidebarMenuButton, { as: RouterLink, to, active: current === to, count }, () => label)
                                        : h(SidebarMenuButton, { as: "a", href: to, active: current === to, count }, () => label)))),
                        ]))),
                h(SidebarInset, null, () => [h(SidebarTrigger), h("main", "Page")]),
            ])),
        { attachTo: document.body, global: { plugins: extra.router ? [extra.router] : [] } },
    );
}

describe("Sidebar", () => {
    it("marks the current page's entry, and only it, with aria-current", async () => {
        const wrapper = shell("/laptops");
        await settle();
        const links = wrapper.findAll("[data-slot=sidebar-menu-button]");
        expect(links.map(l => l.attributes("aria-current"))).toEqual([undefined, "page", undefined]);
        expect(links[1]!.classes()).toContain("bg-sidebar-accent");
        expect(links[0]!.classes()).not.toContain("bg-sidebar-accent");
        expect(links[0]!.text()).toContain("12");
        expect(links[0]!.element.tagName).toBe("A");
    });

    it("names a group by its label", async () => {
        const wrapper = shell("/servers");
        await settle();
        const group = wrapper.find("[data-slot=sidebar-group]");
        expect(group.attributes("role")).toBe("group");
        expect(document.getElementById(group.attributes("aria-labelledby")!)?.textContent).toBe("Devices");
    });

    it("is a column from md up, and on a phone a sheet from the left that the trigger opens", async () => {
        setViewport("phone");
        const open = ref(false);
        const wrapper = shell("/servers", { open });
        await settle();
        const aside = wrapper.find("aside[data-slot=sidebar]");
        expect(aside.classes()).toEqual(expect.arrayContaining(["hidden", "md:flex", "w-60"]));
        expect(document.querySelector("[role=dialog]")).toBeNull();

        const trigger = wrapper.find("[data-slot=sidebar-trigger]");
        expect(trigger.classes()).toContain("md:hidden");
        expect(trigger.attributes("aria-expanded")).toBe("false");
        expect(trigger.text()).toBe("Open menu");
        await trigger.trigger("click");
        await settle();
        expect(open.value).toBe(true);
        const sheet = document.querySelector<HTMLElement>("[role=dialog]")!;
        expect(sheet.dataset.side).toBe("left");
        expect(sheet.querySelector("[aria-current=page]")?.textContent).toContain("Servers");
        expect(document.getElementById(sheet.getAttribute("aria-labelledby")!)?.textContent?.trim()).toBe("Menu");
        expect(trigger.attributes("aria-expanded")).toBe("true");

        // The window grows past md: the column is back, the sheet goes.
        setViewport("desktop");
        await settle();
        expect(open.value).toBe(false);
    });

    it("closes the phone's menu when the route changes", async () => {
        setViewport("phone");
        const router = createRouter({ history: createMemoryHistory(), routes: PAGES.map(([path]) => ({ path, component: { render: () => null } })) });
        await router.push("/servers");
        const open = ref(true);
        shell("/servers", { open, router });
        await settle();
        expect(document.querySelector("[role=dialog]")).not.toBeNull();
        await router.push("/licences");
        await settle();
        expect(open.value).toBe(false);
    });

    it("gives its entries a type when they are buttons, and lends its look with as-child", async () => {
        const wrapper = mount(defineComponent(() => () =>
            h(SidebarProvider, null, () => h(SidebarMenu, null, () => [
                h(SidebarMenuItem, null, () => h(SidebarMenuButton, { active: true }, { icon: () => h("svg", { id: "icon" }), default: () => "Search" })),
                h(SidebarMenuItem, null, () => h(SidebarMenuButton, { asChild: true }, () => h("a", { href: "/help", id: "help" }, "Help"))),
            ]))));
        const [button, link] = wrapper.findAll("[data-slot=sidebar-menu-button]");
        expect(button!.attributes("type")).toBe("button");
        expect(button!.attributes("aria-current")).toBe("page");
        expect(button!.find("[data-slot=sidebar-menu-icon]").classes()).not.toContain("text-muted-foreground");
        expect(link!.element.id).toBe("help");
        expect(link!.attributes("type")).toBeUndefined();
        expect(link!.classes()).toContain("min-h-8");
    });
});
