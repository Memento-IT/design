import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { Progress } from ".";

describe("Progress", () => {
    it("is a progressbar with its value, min, max and name", () => {
        const w = mount(Progress, { props: { value: 3, max: 12, label: "Copying files", valueText: "3 of 12 files", showValue: true } });
        const bar = w.get('[role="progressbar"]');
        expect(bar.attributes("aria-valuenow")).toBe("3");
        expect(bar.attributes("aria-valuemin")).toBe("0");
        expect(bar.attributes("aria-valuemax")).toBe("12");
        expect(bar.attributes("aria-valuetext")).toBe("3 of 12 files");
        expect(bar.attributes("aria-label")).toBe("Copying files");
        expect(w.get('[data-slot="progress-fill"]').attributes("style")).toContain("width: 25%");
        expect(w.get('[data-slot="progress-value"]').text()).toBe("25%");
    });

    it("clamps its value; is named Progress without a label; passes aria-labelledby to the bar", () => {
        const w = mount(Progress, { props: { value: 140 }, attrs: { "aria-labelledby": "upload-title" } });
        const bar = w.get('[role="progressbar"]');
        expect(bar.attributes("aria-valuenow")).toBe("100");
        expect(bar.attributes("aria-labelledby")).toBe("upload-title");
        expect(bar.attributes("aria-label")).toBeUndefined();
        expect(w.find('[data-slot="progress-value"]').exists()).toBe(false);
        expect(mount(Progress, { props: { value: 10 } }).get('[role="progressbar"]').attributes("aria-label")).toBe("Progress");
    });

    it("is indeterminate without a value: no valuenow, a sliding segment, no percentage", () => {
        for (const value of [undefined, null]) {
            const w = mount(Progress, { props: { value, showValue: true, size: "sm" } });
            const bar = w.get('[role="progressbar"]');
            expect(bar.attributes("aria-valuenow")).toBeUndefined();
            expect(w.attributes("data-state")).toBe("indeterminate");
            expect(w.get('[data-slot="progress-fill"]').classes()).toContain("memento-progress-slide");
            expect(bar.classes()).toContain("h-1");
            expect(w.find('[data-slot="progress-value"]').exists()).toBe(false);
        }
    });
});

describe("Progress's tone", () => {
    it("fills in the tone's colour, blue by default", () => {
        const fill = (tone?: "success" | "warning" | "destructive") => mount(Progress, { props: { value: 80, label: "Budget", ...(tone ? { tone } : {}) } }).find("[data-slot=progress-fill]");
        expect(fill().classes()).toContain("bg-primary");
        expect(fill("success").classes()).toContain("bg-success");
        expect(fill("warning").classes()).toContain("bg-warning");
        expect(fill("destructive").classes()).toContain("bg-destructive");
        expect(fill("destructive").attributes("data-tone")).toBe("destructive");
    });
});
