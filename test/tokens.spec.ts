import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain .mjs script, untyped on purpose.
import { cssPath, jsonPath, renderTokensCss } from "../scripts/build-tokens.mjs";

const tokens = JSON.parse(readFileSync(jsonPath, "utf8"));
const theme = readFileSync(new URL("../src/styles/theme.css", import.meta.url), "utf8");

describe("the brand profile", () => {
    it("profil/tokens.css is generated from profil/tokens.json (run `pnpm tokens`)", () => {
        expect(readFileSync(cssPath, "utf8")).toBe(renderTokensCss(tokens));
    });

    it("every colour is a six-digit hex", () => {
        for (const color of Object.values(tokens.color)) expect((color as { hex: string }).hex).toMatch(/^#[0-9A-F]{6}$/);
    });

    it("the kit's brand defaults in theme.css are the profile's", () => {
        expect(theme).toContain(`--brand-hue: ${tokens.brand.hue};`);
        expect(theme).toContain(`--brand-chroma: ${tokens.brand.chroma};`);
        expect(theme).toContain(`--brand-primary: ${tokens.brand.primary};`);
    });

    it("the theme names no hue of its own: every blue and neutral sits on --brand-hue", () => {
        const withoutDefaults = theme.replace(/--brand-primary: [^;]+;/, "");
        // Status colours (red, orange, green) keep their own hues; no blue may.
        expect(withoutDefaults).not.toMatch(/oklch\([0-9.]+ [0-9.]+ 2[2-8]\d[ )]/);
    });
});

describe("theme.css", () => {
    // What the selectors match is checked in a browser by the site's gates (scripts/site-gates.mjs).
    it("stops motion under reduced motion on every element but inside data-keep-motion, at *'s weight", () => {
        const block = /@media \(prefers-reduced-motion: reduce\) \{([^{]*)\{/.exec(theme)?.[1] ?? "";
        const selectors = block.split(/,\s*\n/).map(selector => selector.trim()).filter(Boolean);
        expect(selectors).toEqual([
            ":where(*:not([data-keep-motion], [data-keep-motion] *))",
            ":where(*:not([data-keep-motion], [data-keep-motion] *))::before",
            ":where(*:not([data-keep-motion], [data-keep-motion] *))::after",
        ]);
    });
});
