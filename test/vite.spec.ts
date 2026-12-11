import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { MEMENTO_UI_IMPORTS } from "../vite.js";

const files = (dir: string): string[] => readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|vue)$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
});

describe("@memento/ui/vite", () => {
    it("lists every bare module the kit imports, so an app's dev server pre-bundles them up front", () => {
        const imported = new Set<string>();
        for (const file of files(new URL("../src", import.meta.url).pathname)) {
            for (const [, spec] of readFileSync(file, "utf8").matchAll(/from ["']([^"'./][^"']*)["']/g)) {
                if (spec && !["vue", "vue-router"].includes(spec)) imported.add(spec);
            }
        }
        expect([...imported].sort()).toEqual([...MEMENTO_UI_IMPORTS].sort());
    });
});
