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

    // An app derives the hue from a name, so it can be any: the letters must be AA (4.5:1) on
    // their tile at every hue, and both colours inside sRGB, where a browser would clip an
    // out-of-gamut one to another colour (and another contrast).
    it.each([["light", ".monogram"], ["dark", ".dark .monogram"]])("keeps a monogram's letters AA on its tile at every hue, in sRGB (%s)", (_, selector) => {
        const block = new RegExp(`\\n${selector.replace(/\./g, "\\.")} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";
        const tint = (property: string) => {
            const [, l, c] = new RegExp(`${property}: oklch\\(([\\d.]+) ([\\d.]+) `).exec(block) ?? [];
            return [Number(l), Number(c)] as const;
        };
        const [background, text] = [tint("background"), tint("color")];
        expect(background[1]).toBeGreaterThan(0);
        const outside: number[] = [];
        let lowest = Infinity;
        for (let hue = 0; hue < 360; hue++) {
            const [bg, fg] = [linearSrgb(...background, hue), linearSrgb(...text, hue)];
            if ([...bg, ...fg].some(channel => channel < -1e-4 || channel > 1 + 1e-4)) outside.push(hue);
            const [hi, lo] = [luminance(bg), luminance(fg)].sort((x, y) => y - x) as [number, number];
            lowest = Math.min(lowest, (hi + 0.05) / (lo + 0.05));
        }
        expect(outside).toEqual([]);
        expect(lowest).toBeGreaterThanOrEqual(4.5);
    });

    // identityColor(): a solid mark at --identity-l / --identity-c, any hue: 3:1 on the card
    // (WCAG 1.4.11, a graphic with no text), inside sRGB.
    it.each([["light", ":root,\n.light {", [1, 0, 0]], ["dark", ".dark {", [0.21, 0.007, 256]]] as const)("keeps an identity mark 3:1 on the card at every hue, in sRGB (%s)", (_, selector, card) => {
        const block = css.slice(css.indexOf(selector), css.indexOf("\n}", css.indexOf(selector)));
        const l = Number(/--identity-l: ([\d.]+);/.exec(block)?.[1]);
        const c = Number(/--identity-c: ([\d.]+);/.exec(block)?.[1]);
        expect(l).toBeGreaterThan(0);
        const ground = luminance(linearSrgb(card[0], card[1], card[2]));
        const outside: number[] = [];
        let lowest = Infinity;
        for (let hue = 0; hue < 360; hue++) {
            const mark = linearSrgb(l, c, hue);
            if (mark.some(channel => channel < -1e-4 || channel > 1 + 1e-4)) outside.push(hue);
            const [hi, lo] = [luminance(mark), ground].sort((x, y) => y - x) as [number, number];
            lowest = Math.min(lowest, (hi + 0.05) / (lo + 0.05));
        }
        expect(outside).toEqual([]);
        expect(lowest).toBeGreaterThanOrEqual(3);
    });

    // The focus ring (`focus-ring`) is a 2px outline 2px off the control, so it lies on the
    // surface around it: 3:1 against every surface (WCAG 2.2 focus appearance, 2.4.13). Dark: the
    // ring follows the brand's hue and chroma, so at every hue. Light: it is the brand's primary,
    // checked for Memento IT's and for a strongly coloured one (Playout's violet).
    const block = (selector: string) => css.slice(css.indexOf(selector), css.indexOf("\n}", css.indexOf(selector)));
    const surfaces = (selector: string) => ["background", "card", "popover", "sidebar"].map(name => {
        const [, l, c] = new RegExp(`--${name}: oklch\\(([\\d.]+) ([\\d.]+) `).exec(block(selector)) ?? [];
        expect(l, name).toBeDefined();
        return [name, Number(l), Number(c)] as const;
    });
    const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

    it("keeps the dark theme's focus ring 3:1 on every surface at every hue", () => {
        expect(block(".dark {")).toMatch(/--ring: oklch\(0\.68 calc\(0\.16 \* var\(--brand-chroma\)\) var\(--brand-hue\)\);/);
        let lowest = Infinity;
        for (const chroma of [0.76, 1]) {
            for (let hue = 0; hue < 360; hue++) {
                const ring = luminance(linearSrgb(0.68, 0.16 * chroma, hue));
                for (const [, l, c] of surfaces(".dark {")) lowest = Math.min(lowest, contrast(ring, luminance(linearSrgb(l, c, hue))));
            }
        }
        expect(lowest).toBeGreaterThanOrEqual(3);
    });

    it.each([["Memento IT", [0.485, 0.164, 256]], ["Playout", [0.54, 0.21, 294]]] as const)("keeps the light theme's focus ring (%s's primary) 3:1 on every surface", (_, [l, c, hue]) => {
        expect(block(":root,\n.light {")).toMatch(/--ring: var\(--brand-primary\);/);
        const ring = luminance(linearSrgb(l, c, hue));
        for (const [name, sl, sc] of surfaces(":root,\n.light {")) {
            expect(contrast(ring, luminance(linearSrgb(sl, sc, hue))), name).toBeGreaterThanOrEqual(3);
        }
    });
});

/** OKLCH to linear-light sRGB (Björn Ottosson's OKLab matrices). */
function linearSrgb (l: number, c: number, hue: number): [number, number, number] {
    const a = c * Math.cos(hue * Math.PI / 180);
    const b = c * Math.sin(hue * Math.PI / 180);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
        4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
        -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
        -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S
    ];
}

/** WCAG's relative luminance, from linear-light sRGB. */
function luminance ([r, g, b]: [number, number, number]): number {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
