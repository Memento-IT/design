// The design site's UI gate (the handbook's ci.md, «UI gates»): axe (WCAG 2.2 A + AA, contrast
// and target size included) on every built page, at desktop and phone width, in light and dark, with the
// «For developers» folds open, plus the states a page alone does not show (the search with
// results, an open dialog, an open menu, an open list); no page wider than a 390 px phone; and
// what only a browser can tell of the kit (LOOKS).
// Run after `pnpm docs:build`: `pnpm test:gates`. Exit 0 passed, 1 a gate failed, 3 the site did
// not come up.
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { createServer } from "node:net";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "docs/.vitepress/dist");

const pages = (function walk (dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === "assets" ? [] : walk(path);
        return entry.name.endsWith(".html") && entry.name !== "404.html" ? [`/${relative(dist, path)}`] : [];
    });
})(dist).sort();

const port = await new Promise(resolve => {
    const server = createServer().listen(0, () => {
        const { port: free } = server.address();
        server.close(() => resolve(free));
    });
});
const preview = spawn("pnpm", ["exec", "vitepress", "preview", "docs", "--port", String(port)], { cwd: root, stdio: "ignore", detached: true });
const base = `http://localhost:${port}`;
const stop = () => { try { process.kill(-preview.pid); } catch { /* already gone */ } };
// A crash (a page that never settles) must not leave the server running.
process.on("exit", stop);

async function up () {
    for (let i = 0; i < 50; i++) {
        try {
            if ((await fetch(`${base}/index.html`)).ok) return true;
        } catch { /* not yet */ }
        await new Promise(resolve => setTimeout(resolve, 200));
    }
    return false;
}
if (!await up()) {
    console.error("The site did not come up.");
    stop();
    process.exit(3);
}

/** The states a page alone does not show: [page, name, what to do]. */
const STATES = [
    ["/index.html", "search", async page => {
        await page.keyboard.press("Control+k");
        await page.getByRole("combobox").fill("colour");
        await page.waitForSelector("[data-slot=command-item]");
    }],
    ["/components/date-picker.html", "calendar", async page => {
        await page.locator("#date-period").click();
        await page.waitForSelector("[data-slot=date-picker-content]");
    }],
    ["/components/dialog.html", "dialog", async page => {
        await page.locator("figure.demo button").first().click();
        await page.waitForSelector("[data-slot=dialog-content]");
    }],
    ["/components/confirm.html", "confirm", async page => {
        await page.locator("figure.demo button").first().click();
        await page.waitForSelector("[role=alertdialog]");
    }],
    ["/components/sheet.html", "bottom sheet", async page => {
        await page.getByRole("button", { name: "Assign the ticket" }).click();
        await page.waitForSelector("[data-slot=sheet-handle]");
    }],
    ["/components/dropdown-menu.html", "menu", async page => {
        await page.locator("figure.demo button").first().click();
        await page.waitForSelector("[role=menu]");
    }],
    ["/components/select.html", "select", async page => {
        await page.locator("figure.demo [role=combobox]").first().click();
        await page.waitForSelector("[data-slot=select-content]");
    }],
    ["/components/multi-select.html", "multi-select", async page => {
        await page.locator("figure.demo [data-slot=multi-select-trigger]").first().click();
        await page.waitForSelector("[data-slot=multi-select-item]");
        await page.keyboard.press("ArrowDown");
    }],
    ["/components/combobox.html", "combobox", async page => {
        await page.locator("figure.demo [role=combobox]").first().pressSequentially("berg");
        await page.waitForSelector("[data-slot=combobox-item]");
        await page.keyboard.press("ArrowDown");
    }],
    ["/components/button.html", "busy button", async page => {
        await page.getByRole("button", { name: "Sync now" }).click();
        await page.waitForSelector("figure.demo [aria-busy=true]");
    }],
    ["/components/sonner.html", "toasts", async page => {
        for (const button of await page.locator("figure.demo button").all()) await button.click();
        await page.waitForSelector("[data-sonner-toast].toast-undo");
    }],
    ["/components/error-summary.html", "refused form", async page => {
        await page.getByRole("button", { name: "Create user" }).click();
        await page.waitForSelector("[data-slot=error-summary]");
    }],
    ["/components/undo-notice.html", "undo notice", async page => {
        await page.locator("figure.demo [data-archive]").first().click();
        await page.waitForSelector("[data-slot=undo-notice]");
    }]
];

/** What only a browser can tell, each on a page: [page, what, check → the failures], desktop, light. */
const LOOKS = [
    // An inline segmented control is as wide as its words: none is cut. 0.4.0 let a word truncate
    // (for a fluid band) and so shrank every option to an equal share of the band, cutting each
    // word longer than the average («Month», «CSV»).
    ["/components/segmented-control.html", "every inline option's word whole", page => page.evaluate(() =>
        [...document.querySelectorAll("[data-slot=segmented-control]:not(.w-full) [data-slot=segmented-control-label] > span")]
            .filter(word => word.scrollWidth > word.clientWidth)
            .map(word => `«${word.textContent}» cut to ${word.clientWidth}px of ${word.scrollWidth}px`))],
    // A clear ✕ sits by the chevron (the box's last icon), however wide the box (`w-full`, `w-56`).
    ...["select", "combobox", "multi-select"].map(name => [`/components/${name}.html`, "the ✕ by the chevron", page => page.evaluate(() => {
        const clears = [...document.querySelectorAll("[data-slot=select-clear], [data-slot=combobox-clear], [data-slot=multi-select-clear]")];
        if (!clears.length) return ["no clearable box on the page"];
        return clears.flatMap(clear => {
            const box = clear.closest("[data-slot=select-trigger], [data-slot=combobox], [data-slot=multi-select-trigger]");
            const chevron = [...box.querySelectorAll("svg")].at(-1);
            const gap = chevron.getBoundingClientRect().left - clear.getBoundingClientRect().right;
            return gap > 16 ? [`a ✕ ${Math.round(gap)}px from its chevron`] : [];
        });
    })]),
    // The focus ring (theme.css, `focus-ring`): a 2px solid outline in `--ring`, 2px off the edge, on
    // every button variant, light and dark, under Memento IT's colours and a strongly coloured brand
    // (Playout's violet, `--brand-*` as its theme sets them). Its contrast is test/theme.spec.ts's.
    ...[["light", null], ["dark", null], ["light", "Playout"], ["dark", "Playout"]].map(([theme, brand]) => ["/components/button.html", `the focus ring (${theme}${brand ? `, ${brand}` : ""})`, async page => {
        await page.evaluate(([dark, violet]) => {
            document.documentElement.classList.toggle("dark", dark);
            if (violet) {
                const root = document.documentElement.style;
                root.setProperty("--brand-hue", "294");
                root.setProperty("--brand-chroma", "1");
                root.setProperty("--brand-primary", "oklch(0.54 0.21 294)");
            }
        }, [theme === "dark", Boolean(brand)]);
        const failures = [];
        for (const button of await page.locator("figure.demo [data-slot=button]:not([disabled])").all()) {
            await button.focus();
            failures.push(...await button.evaluate(element => {
                const style = getComputedStyle(element);
                const ring = getComputedStyle(document.documentElement).getPropertyValue("--ring").trim();
                const probe = document.createElement("i");
                probe.style.color = ring;
                document.body.append(probe);
                const ringColour = getComputedStyle(probe).color;
                probe.remove();
                const name = element.textContent.trim() || element.getAttribute("aria-label");
                const found = [];
                if (!element.matches(":focus-visible")) found.push(`${name}: not :focus-visible`);
                if (style.outlineStyle !== "solid" || style.outlineWidth !== "2px") found.push(`${name}: outline ${style.outlineStyle} ${style.outlineWidth}`);
                if (style.outlineOffset !== "2px") found.push(`${name}: outline-offset ${style.outlineOffset}`);
                if (style.outlineColor !== ringColour) found.push(`${name}: outline ${style.outlineColor}, the ring is ${ringColour}`);
                return found;
            }));
        }
        return failures;
    }]),
    // A busy button keeps its label as its accessible name (the spinner is aria-hidden).
    ["/components/button.html", "a busy button's name", async page => {
        const busy = page.locator("figure.demo [aria-busy=true]");
        const named = page.getByRole("button", { name: "Saving changes", exact: true });
        return (await busy.count()) && (await named.count()) === 1 && (await named.getAttribute("aria-busy")) === "true"
            ? []
            : ["no busy button named «Saving changes»"];
    }],
    // Reduced motion stops all motion but inside `data-keep-motion` (theme.css).
    ["/index.html", "data-keep-motion under reduced motion", page => page.evaluate(() => {
        const duration = keep => {
            const host = document.createElement("div");
            if (keep) host.setAttribute("data-keep-motion", "");
            host.innerHTML = "<span style=\"display:block;animation:pulse 2s infinite;transition:opacity 300ms\"></span>";
            document.body.append(host);
            const style = getComputedStyle(host.firstElementChild);
            const found = [style.animationDuration, style.transitionDuration];
            host.remove();
            return found;
        };
        const [outside, inside] = [duration(false), duration(true)];
        return [
            ...(outside[0] === "2s" || outside[1] === "0.3s" ? [`outside data-keep-motion it still moves (${outside})`] : []),
            ...(inside[0] !== "2s" || inside[1] !== "0.3s" ? [`inside data-keep-motion it was stopped (${inside})`] : []),
        ];
    }), { reducedMotion: "reduce" }]
];

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const failures = [];
const browser = await chromium.launch();

async function check (path, theme, width, act, label) {
    const context = await browser.newContext({ viewport: VIEWPORTS[width], colorScheme: theme });
    await context.addInitScript(mode => localStorage.setItem("memento-design-theme", mode), theme);
    const page = await context.newPage();
    // A busy machine (several builds at once) can take longer than Playwright's 30 s to settle a
    // page: the gate is about what the page is, not how fast a loaded laptop serves it.
    page.setDefaultNavigationTimeout(120_000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    if (act) await act(page);
    else await page.evaluate(() => document.querySelectorAll("details").forEach(details => (details.open = true)));
    await page.waitForTimeout(250);
    const where = `${path}${label ? ` [${label}]` : ""} ${theme} ${width}`;
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of violations) failures.push(`${where}: ${v.id} (${v.impact}) ${v.help}\n    ${v.nodes.slice(0, 3).map(node => node.target.join(" ")).join("\n    ")}`);
    if (width === "phone" && !act) {
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) failures.push(`${where}: the page is ${overflow}px wider than the phone`);
    }
    for (const error of errors) failures.push(`${where}: page error: ${error}`);
    await context.close();
}

for (const path of pages) {
    for (const theme of ["light", "dark"]) {
        for (const width of ["desktop", "phone"]) await check(path, theme, width);
    }
    process.stdout.write(".");
}
for (const [path, label, act] of STATES) {
    for (const theme of ["light", "dark"]) await check(path, theme, "desktop", act, label);
}
for (const [path, what, look, options = {}] of LOOKS) {
    const context = await browser.newContext({ viewport: VIEWPORTS.desktop, ...options });
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(120_000);
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    for (const failure of await look(page)) failures.push(`${path} [${what}]: ${failure}`);
    await context.close();
}
await browser.close();
stop();

console.log(`\n${pages.length} pages, ${STATES.length} states, light and dark, desktop and phone; ${LOOKS.length} looks.`);
if (failures.length) {
    console.error(`${failures.length} failures:\n${failures.join("\n")}`);
    process.exit(1);
}
console.log("No violations.");
