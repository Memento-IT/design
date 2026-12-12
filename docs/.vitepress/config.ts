// The design site: the profile, the tokens and the kit, shown with the kit itself. VitePress for the
// pages, with a theme of our own built from the kit (a sidebar frame and an inset panel, as Atlas'
// console) rather than VitePress's default theme, whose global styles would restyle the very
// components the site shows.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitepress";

import { mementoUiOptimizeDeps } from "../../vite.js";

const root = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

/** A page's title and lead, from its frontmatter (the layout shows them; the markdown has no h1). */
function frontmatter (file: string): { title: string; description: string } {
    // In dev, VitePress hands a hot-updated page's path joined to the source folder twice.
    const docs = root("docs/");
    const path = file.slice(Math.max(0, file.lastIndexOf(docs)));
    let head = "";
    try {
        head = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, "utf8"))?.[1] ?? "";
    } catch {
        // Not found: the page is indexed without its title.
    }
    const field = (name: string) => new RegExp(`^${name}:\\s*(.*)$`, "m").exec(head)?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
    return { title: field("title"), description: field("description") };
}

const HEADING = /<h(\d*).*?>(.*?<a.*? href="#.*?".*?>.*?<\/a>)<\/h\1>/gi;
const HEADING_CONTENT = /(.*?)<a.*? href="#(.*?)".*?>.*?<\/a>/i;
const text = (html: string) => html
    // A demo's source is code, not words to find the page by.
    .replace(/<div class="language-[\s\S]*?<\/pre><\/div>/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * VitePress's own split of a page into its sections, with the page itself as the first one (its
 * frontmatter title and lead and what comes before the first heading) and its title as every
 * section's parent, since the pages have no h1.
 */
function* sections (file: string, html: string) {
    const { title, description } = frontmatter(file);
    const parts = html.split(HEADING);
    const intro = parts.shift() ?? "";
    if (title) yield { anchor: "", titles: [title], text: `${description} ${text(intro)}` };
    const parents: string[] = title ? [title] : [];
    for (let i = 0; i < parts.length; i += 3) {
        const level = Number.parseInt(parts[i]!) - 1;
        const match = HEADING_CONTENT.exec(parts[i + 1] ?? "");
        const heading = (match?.[1] ?? "").replace(/<[^>]*>/g, "").trim();
        if (!heading) continue;
        parents.length = level;
        parents[level] = heading;
        yield { anchor: match?.[2] ?? "", titles: parents.filter(Boolean), text: text(parts[i + 2] ?? "") };
    }
}

export default defineConfig({
    lang: "en",
    title: "Memento IT design",
    titleTemplate: ":title · Memento IT design",
    description: "Memento IT's design system: the brand profile, the tokens and the Vue kit, each part shown working.",
    // oauth2-proxy serves the files as they are: links end in .html.
    cleanUrls: false,
    // The writers' guide for the site itself, not a page of it.
    srcExclude: ["WRITING.md"],
    lastUpdated: false,
    head: [
        ["link", { rel: "icon", href: "/favicon.ico", sizes: "48x48" }],
        ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
        ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
        ["meta", { name: "robots", content: "noindex, nofollow" }],
        // The stored theme before the first paint (the kit's `themeScript`, with the site's key).
        ["script", {}, `(()=>{let m;try{m=localStorage.getItem("memento-design-theme")}catch{}m=m===null||m===undefined?"system":(m==='light'||m==='dark'?m:'system');const d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light'})()`]
    ],
    // The site's search (theme/SiteSearch.vue) reads VitePress's local index.
    themeConfig: { search: { provider: "local", options: { miniSearch: { _splitIntoSections: (file: string, html: string) => sections(file, html) } } } },
    markdown: {
        theme: { light: "github-light-default", dark: "github-dark-default" },
        lineNumbers: false
    },
    vite: {
        // VitePress 1 runs its own Vite (5); @tailwindcss/vite is typed against the repo's, and works on both.
        plugins: [tailwindcss() as never],
        resolve: {
            // The demos import the kit by its package name, as an app does (package.json `exports`).
            alias: [
                { find: /^@memento\/ui$/, replacement: root("src/index.ts") },
                { find: /^@memento\/ui\/theme\.css$/, replacement: root("src/styles/theme.css") },
                { find: /^@memento\/ui\/(utils|theme|floating|slot)$/, replacement: root("src/lib/$1.ts") },
                { find: /^@memento\/ui\/(profil|logo|fonts)\/(.*)$/, replacement: root("$1/$2") },
                { find: /^@memento\/ui\/vite$/, replacement: root("vite.js") },
                { find: /^@memento\/ui\/([a-z-]+)$/, replacement: root("src/components/$1/index.ts") }
            ]
        },
        // The kit is source (aliased above); what it imports is pre-bundled at start, so the dev
        // server does not re-bundle and reload a page when a demo first loads one (@memento/ui/vite).
        optimizeDeps: { include: mementoUiOptimizeDeps.include },
        ssr: {
            // Source packages and CSS-importing ones: let Vite transform them.
            noExternal: ["openvue", "@openvue/core", "vue-sonner"]
        },
        server: { fs: { allow: [root("")] } },
        // One bundle for the whole kit is expected: the site shows all of it.
        build: { chunkSizeWarningLimit: 2000 }
    }
});
