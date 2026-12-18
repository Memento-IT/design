import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineLoader } from "vitepress";

/** One custom property of the kit's theme, with its value in each theme where it has two. */
export interface Token {
    name: string
    light: string
    dark?: string
    /** The comment above it in theme.css, when it has one. */
    note?: string
}

export interface Tokens {
    colours: Token[]
    brand: Token[]
    stacking: Token[]
    theme: Token[]
}

declare const data: Tokens;
export { data };

const FILE = fileURLToPath(new URL("../../src/styles/theme.css", import.meta.url));

/** The `--name: value;` declarations of the first block whose selector matches, in order. */
function block (css: string, selector: RegExp): Map<string, string> {
    const start = css.search(selector);
    if (start === -1) return new Map();
    const open = css.indexOf("{", start);
    const body = css.slice(open + 1, css.indexOf("\n}", open));
    const out = new Map<string, string>();
    for (const [, name, value] of body.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+):\s*([^;]+);/g)) out.set(name!, value!.trim());
    return out;
}

/** The kit's tokens, read from src/styles/theme.css at build time, so this page never drifts. */
export default defineLoader({
    watch: [FILE],
    load (): Tokens {
        const css = readFileSync(FILE, "utf8");
        const light = block(css, /^:root,\n\.light \{/m);
        const dark = block(css, /^\.dark \{/m);
        const root = [...css.matchAll(/^:root \{[\s\S]*?\n\}/gm)].map(m => block(m[0], /^:root \{/m));
        const theme = block(css, /^@theme inline \{/m);
        const brand = root.find(b => b.has("--brand-hue")) ?? new Map<string, string>();
        const stacking = root.find(b => b.has("--z-bar")) ?? new Map<string, string>();
        const motion = root.find(b => b.has("--motion-fast")) ?? new Map<string, string>();
        return {
            colours: [...light].filter(([name]) => name !== "color-scheme").map(([name, value]) => ({ name, light: value, dark: dark.get(name) })),
            brand: [...brand].map(([name, value]) => ({ name, light: value })),
            stacking: [...stacking].map(([name, value]) => ({ name, light: value })),
            theme: [...theme, ...motion].filter(([name]) => !name.startsWith("--color-")).map(([name, value]) => ({ name, light: value }))
        };
    }
});
