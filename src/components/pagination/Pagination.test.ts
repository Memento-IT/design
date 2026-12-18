import { mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { Pagination, paginationItems } from ".";

const row = (page: number, count: number, siblings = 1) =>
    paginationItems(page, count, siblings).map(i => (i.type === "page" ? i.page : "…")).join(" ");

describe("paginationItems", () => {
    it("shows every page while they fit", () => {
        expect(row(1, 1)).toBe("1");
        expect(row(2, 2)).toBe("1 2");
        expect(row(4, 7)).toBe("1 2 3 4 5 6 7");
    });

    it("keeps the first and the last, the current with its siblings, and a gap for two pages or more", () => {
        expect(row(1, 11)).toBe("1 2 3 4 5 … 11");
        expect(row(4, 11)).toBe("1 2 3 4 5 … 11");
        expect(row(5, 11)).toBe("1 … 4 5 6 … 11");
        expect(row(8, 11)).toBe("1 … 7 8 9 10 11");
        expect(row(11, 11)).toBe("1 … 7 8 9 10 11");
        expect(row(10, 20, 2)).toBe("1 … 8 9 10 11 12 … 20");
        expect(row(10, 20, 0)).toBe("1 … 10 … 20");
    });

    it("keeps one length while the current page moves, and clamps a page out of range", () => {
        for (let p = 1; p <= 30; p++) expect(paginationItems(p, 30).length).toBe(7);
        expect(row(0, 11)).toBe(row(1, 11));
        expect(row(99, 11)).toBe(row(11, 11));
    });
});

function render (props: Record<string, unknown> = {}) {
    const page = ref(3);
    const wrapper = mount(defineComponent(() => () => h(Pagination, {
        "total": 214,
        "page": page.value,
        "onUpdate:page": (p: number) => (page.value = p),
        ...props,
    })));
    return { wrapper, page };
}
const pages = (w: ReturnType<typeof render>["wrapper"]) => w.findAll("[data-slot=pagination-page]");

describe("Pagination", () => {
    it("is a named navigation with the current page marked and the gaps hidden", () => {
        const { wrapper } = render();
        const nav = wrapper.find("nav");
        expect(nav.attributes("aria-label")).toBe("Pagination");
        // 214 items, 20 a page: 11 pages.
        expect(pages(wrapper).map(b => b.text())).toEqual(["1", "2", "3", "4", "5", "11"]);
        const current = wrapper.findAll("[aria-current=page]");
        expect(current).toHaveLength(1);
        expect(current[0]!.text()).toBe("3");
        expect(current[0]!.attributes("aria-label")).toBe("Page 3");
        expect(wrapper.find("[data-slot=pagination-gap]").attributes("aria-hidden")).toBe("true");
        expect(wrapper.find("[data-slot=pagination-page-of]").text()).toBe("Page 3 of 11");
    });

    it("moves by previous, next and a page's number, through v-model:page", async () => {
        const { wrapper, page } = render();
        await wrapper.find("[data-slot=pagination-next]").trigger("click");
        expect(page.value).toBe(4);
        await wrapper.find("[data-slot=pagination-previous]").trigger("click");
        expect(page.value).toBe(3);
        await pages(wrapper).find(b => b.text() === "11")!.trigger("click");
        expect(page.value).toBe(11);
        expect(wrapper.find("[aria-current=page]").text()).toBe("11");
    });

    it("stops at the ends, with previous or next still focusable but disabled", async () => {
        const { wrapper, page } = render();
        page.value = 1;
        await wrapper.vm.$nextTick();
        const previous = wrapper.find("[data-slot=pagination-previous]");
        expect(previous.attributes("aria-disabled")).toBe("true");
        expect(previous.attributes("disabled")).toBeUndefined();
        await previous.trigger("click");
        expect(page.value).toBe(1);
        expect(wrapper.find("[data-slot=pagination-next]").attributes("aria-disabled")).toBeUndefined();

        page.value = 11;
        await wrapper.vm.$nextTick();
        await wrapper.find("[data-slot=pagination-next]").trigger("click");
        expect(page.value).toBe(11);
        expect(wrapper.find("[data-slot=pagination-next]").attributes("aria-disabled")).toBe("true");
    });

    it("says the range shown, and one page when there are no items", async () => {
        const { wrapper, page } = render({ showRange: true });
        expect(wrapper.find("[data-slot=pagination-range]").text()).toBe("41–60 of 214");
        page.value = 11;
        await wrapper.vm.$nextTick();
        expect(wrapper.find("[data-slot=pagination-range]").text()).toBe("201–214 of 214");

        const empty = render({ total: 0, page: 1, showRange: true }).wrapper;
        expect(empty.find("[data-slot=pagination-range]").text()).toBe("0–0 of 0");
        expect(pages(empty).map(b => b.text())).toEqual(["1"]);
    });

    it("takes its words from the props, else the app's locale", () => {
        const { wrapper } = render({ label: "Licences, pages", previousLabel: "Forrige side", nextLabel: "Neste side", pageSize: 50 });
        expect(wrapper.find("nav").attributes("aria-label")).toBe("Licences, pages");
        expect(wrapper.find("[data-slot=pagination-previous]").attributes("aria-label")).toBe("Forrige side");
        expect(wrapper.find("[data-slot=pagination-next]").attributes("aria-label")).toBe("Neste side");
        expect(pages(wrapper).map(b => b.text())).toEqual(["1", "2", "3", "4", "5"]);
    });
});
