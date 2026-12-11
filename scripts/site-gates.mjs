// The design site's UI gate (the handbook's ci.md, «UI gates»): axe (WCAG 2.1 A + AA, contrast
// included) on every built page, at desktop and phone width, in light and dark, with the
// «For developers» folds open, plus the states a page alone does not show (the search with
// results, an open dialog, an open menu); and no page wider than a 390 px phone.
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
    ["/components/combobox.html", "combobox", async page => {
        await page.locator("figure.demo [role=combobox]").first().pressSequentially("berg");
        await page.waitForSelector("[data-slot=combobox-item]");
        await page.keyboard.press("ArrowDown");
    }]
];

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const failures = [];
const browser = await chromium.launch();

async function check (path, theme, width, act, label) {
    const context = await browser.newContext({ viewport: VIEWPORTS[width], colorScheme: theme });
    await context.addInitScript(mode => localStorage.setItem("memento-design-theme", mode), theme);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    if (act) await act(page);
    else await page.evaluate(() => document.querySelectorAll("details").forEach(details => (details.open = true)));
    await page.waitForTimeout(250);
    const where = `${path}${label ? ` [${label}]` : ""} ${theme} ${width}`;
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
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
await browser.close();
stop();

console.log(`\n${pages.length} pages, ${STATES.length} states, light and dark, desktop and phone.`);
if (failures.length) {
    console.error(`${failures.length} failures:\n${failures.join("\n")}`);
    process.exit(1);
}
console.log("No violations.");
