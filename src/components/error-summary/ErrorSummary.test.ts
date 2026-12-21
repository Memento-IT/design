import { config, flushPromises, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { describe, expect, it } from "vitest";
import { defineComponent, h, ref } from "vue";
import { ErrorSummary, focusField, type ErrorSummaryItem } from ".";
import { Field } from "../field";

// A form as an app writes it: Fields whose ids the summary's items point at, one of them folded
// away in a closed <details>.
const Form = defineComponent({
    props: { errors: { type: Array as () => ErrorSummaryItem[], required: true } },
    setup (props) {
        return () => h("form", [
            h(ErrorSummary, { errors: props.errors, title: "2 settings were not saved" }),
            h(Field, { id: "company", label: "Company name", error: "Enter the company's name." }, {
                default: ({ id }: { id: string }) => h("input", { id, "data-testid": "company" })
            }),
            h("details", { "data-testid": "advanced" }, [
                h("summary", "Advanced"),
                h(Field, { id: "email", label: "Billing email" }, {
                    default: ({ id }: { id: string }) => h("input", { id, "data-testid": "email" })
                })
            ])
        ]);
    }
});
const ERRORS: ErrorSummaryItem[] = [
    { id: "company", label: "Company name", message: "Enter the company's name." },
    { id: "email", label: "Billing email", message: "Enter a whole address, such as faktura@fjordlogistikk.no." }
];

describe("ErrorSummary", () => {
    it("lists each error as a link to its field, in a group named by its heading", () => {
        const w = mount(ErrorSummary, { props: { errors: ERRORS, title: "2 settings were not saved" } });
        const box = w.get("[data-slot=error-summary]");
        expect(box.attributes("role")).toBe("group");
        expect(box.attributes("tabindex")).toBe("-1");
        const heading = w.get("[data-slot=error-summary-title]");
        expect(heading.element.tagName).toBe("H2");
        expect(box.attributes("aria-labelledby")).toBe(heading.attributes("id"));
        expect(heading.text()).toBe("2 settings were not saved");
        const links = w.findAll("[data-slot=error-summary-link]");
        expect(links.map(link => link.attributes("href"))).toEqual(["#company", "#email"]);
        expect(w.findAll("li")[0]!.text()).toBe("Company name: Enter the company's name.");
        expect(w.get("[data-slot=status-dot]").attributes("data-status")).toBe("failed");
    });

    it("renders nothing without errors", () => {
        expect(mount(ErrorSummary, { props: { errors: [] } }).find("[data-slot=error-summary]").exists()).toBe(false);
    });

    it("takes the focus when it appears, and again for each new list", async () => {
        const errors = ref<ErrorSummaryItem[]>([]);
        const w = mount(() => h(Form, { errors: errors.value }), { attachTo: document.body });
        await flushPromises();
        expect(document.activeElement).toBe(document.body);

        errors.value = [...ERRORS];
        await flushPromises();
        const summary = w.get("[data-slot=error-summary]").element;
        expect(document.activeElement).toBe(summary);

        (w.get("[data-testid=company]").element as HTMLElement).focus();
        errors.value = [ERRORS[0]!];
        await flushPromises();
        expect(document.activeElement).toBe(w.get("[data-slot=error-summary]").element);
    });

    it("leaves the focus where it is with autofocus off", async () => {
        const w = mount(ErrorSummary, { props: { errors: [], autofocus: false }, attachTo: document.body });
        await w.setProps({ errors: ERRORS });
        await flushPromises();
        expect(document.activeElement).toBe(document.body);
    });

    it("puts the focus in a field from its link, opening a closed <details> around it first", async () => {
        const w = mount(Form, { props: { errors: ERRORS }, attachTo: document.body });
        await flushPromises();
        const details = w.get("[data-testid=advanced]").element as HTMLDetailsElement;
        expect(details.open).toBe(false);

        const links = w.findAll("[data-slot=error-summary-link]");
        await links[1]!.trigger("click");
        expect(details.open).toBe(true);
        expect(document.activeElement).toBe(w.get("[data-testid=email]").element);

        await links[0]!.trigger("click");
        expect(document.activeElement).toBe(w.get("[data-testid=company]").element);
    });

    it("takes its heading from the app's locale, at the level asked", () => {
        const plugins = config.global.plugins;
        config.global.plugins = plugins.map(p => (Array.isArray(p) && p[0] === OpenVue ? [OpenVue, { ...p[1], locale: { memento: { errorSummary: "Noe må rettes" } } }] : p));
        try {
            const w = mount(ErrorSummary, { props: { errors: ERRORS, headingLevel: 3 } });
            const heading = w.get("[data-slot=error-summary-title]");
            expect(heading.element.tagName).toBe("H3");
            expect(heading.text()).toBe("Noe må rettes");
        } finally {
            config.global.plugins = plugins;
        }
    });
});

describe("focusField", () => {
    it("focuses the first control inside a box, the picked radio of a group first", () => {
        document.body.innerHTML = `
            <div id="schedule" role="radiogroup"><input type="radio" name="s" value="a"><input type="radio" name="s" value="b" checked></div>
            <section id="identity"><h3>Identity</h3><p>No control here.</p></section>`;
        expect(focusField("schedule")).toBe(true);
        expect((document.activeElement as HTMLInputElement).value).toBe("b");
        expect(focusField("identity")).toBe(true);
        expect(document.activeElement?.id).toBe("identity");
        expect(document.getElementById("identity")!.getAttribute("tabindex")).toBe("-1");
        expect(focusField("nowhere")).toBe(false);
    });
});
