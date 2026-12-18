import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Table, TableCell, TableHead, TableRow, type TableSort } from ".";

describe("TableHead", () => {
    it("is a column header by default, and a plain one has no sort state or button", () => {
        const w = mount(TableHead, { slots: { default: "Licence" } });
        expect(w.element.tagName).toBe("TH");
        expect(w.attributes("scope")).toBe("col");
        expect(w.attributes("aria-sort")).toBeUndefined();
        expect(w.find("button").exists()).toBe(false);
        expect(mount(TableHead, { props: { scope: "row" } }).attributes("scope")).toBe("row");
    });

    it("sorts through a button: aria-sort follows `sort`, the arrow too", async () => {
        const w = mount(TableHead, { props: { sortable: true }, slots: { default: "Seats" } });
        expect(w.attributes("aria-sort")).toBe("none");
        expect(w.find("button").attributes("type")).toBe("button");
        expect(w.find("button").text()).toBe("Seats");
        expect(w.find("[data-icon=none]").exists()).toBe(true);

        await w.setProps({ sort: "asc" });
        expect(w.attributes("aria-sort")).toBe("ascending");
        expect(w.find("[data-icon=asc]").exists()).toBe(true);

        await w.setProps({ sort: "desc" });
        expect(w.attributes("aria-sort")).toBe("descending");
        expect(w.find("[data-icon=desc]").exists()).toBe(true);
    });

    it("asks for asc from unsorted, then desc, then asc again", async () => {
        const sort = ref<TableSort>(null);
        const asked: string[] = [];
        const w = mount(defineComponent(() => () => h(TableHead, {
            sortable: true,
            sort: sort.value,
            onSort: (d: "asc" | "desc") => {
                asked.push(d);
                sort.value = d;
            },
        }, () => "Seats")));
        for (let i = 0; i < 3; i++) await w.find("button").trigger("click");
        expect(asked).toEqual(["asc", "desc", "asc"]);
    });

    it("lines a right-aligned label up with its numbers, the arrow before it", () => {
        const w = mount(TableHead, { props: { sortable: true, align: "right" }, slots: { default: "Seats" } });
        expect(w.classes()).toContain("text-right");
        expect(w.find("button").classes()).toContain("flex-row-reverse");
    });
});

describe("TableCell", () => {
    it("puts a number on the right in figures of one width", () => {
        const w = mount(TableCell, { props: { align: "right" } });
        expect(w.classes()).toEqual(expect.arrayContaining(["text-right", "tabular-nums"]));
        expect(mount(TableCell).classes()).not.toContain("text-right");
    });
});

describe("TableRow", () => {
    it("tints under the pointer only when the reader can act on it", () => {
        const plain = mount(TableRow);
        expect(plain.classes()).not.toContain("hover:bg-accent");
        expect(plain.attributes("data-interactive")).toBeUndefined();
        const acted = mount(TableRow, { props: { interactive: true } });
        expect(acted.classes()).toEqual(expect.arrayContaining(["hover:bg-accent", "cursor-pointer"]));
        expect(acted.attributes("data-interactive")).toBe("true");
    });
});

describe("Table's scrolling box", () => {
    it("is a named, focusable region only when its columns are wider than it", async () => {
        const w = mount(Table, { props: { label: "Backups" }, slots: { default: () => h("tbody") } });
        const box = w.find("[data-slot=table-container]");
        expect(box.attributes("role")).toBeUndefined();
        expect(box.attributes("tabindex")).toBeUndefined();
        Object.defineProperty(box.element, "scrollWidth", { configurable: true, value: 900 });
        Object.defineProperty(box.element, "clientWidth", { configurable: true, value: 390 });
        // The test setup's ResizeObserver is a stub: measure as the observer would.
        (w.vm as unknown as { $: { setupState: { measure?: () => void } } }).$.setupState.measure?.();
        await nextTick();
        expect(box.attributes("role")).toBe("region");
        expect(box.attributes("tabindex")).toBe("0");
        expect(box.attributes("aria-label")).toBe("Backups");
    });
});
