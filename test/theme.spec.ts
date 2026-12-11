import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/*
 * Every Tailwind size is in rem, the 44px coarse-pointer hit areas (`min-h-11`) and the
 * 14/12/11/10px type scale included: they only hold while the root font size is the browser's
 * 16px. The body text size is set on `body`, never on `html`/`:root`.
 */
const css = readFileSync(new URL("../src/styles/theme.css", import.meta.url), "utf8");

describe("theme.css", () => {
    it("leaves the root font size alone", () => {
        for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
            const selectors = m[1]!.split(",").map(s => s.trim());
            if (selectors.some(s => s === "html" || s === ":root")) expect(m[2]).not.toMatch(/font-size/);
        }
    });

    it("sets the 11px and 10px metadata sizes in rem of a 16px root", () => {
        expect(css).toMatch(/--text-2xs:\s*0\.6875rem;/);
        expect(css).toMatch(/--text-3xs:\s*0\.625rem;/);
    });
});
