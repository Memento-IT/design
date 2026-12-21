import type { Component } from "vue";
import { BookOpen, Boxes, LayoutTemplate, Palette } from "lucide-vue-next";

/** One page in the menu. Paths end in .html (config.ts, `cleanUrls`). */
export interface NavLink {
    label: string
    link: string
}

/** A section of the menu: its heading, its icon and its pages. */
export interface NavSection {
    label: string
    icon: Component
    items: NavLink[]
}

/** Every component folder in src/components/, in the order of the menu. */
export const COMPONENTS: NavLink[] = [
    ["Accordion", "accordion"],
    ["Alert", "alert"],
    ["Alert dialog", "alert-dialog"],
    ["Avatar", "avatar"],
    ["Badge", "badge"],
    ["Breadcrumb", "breadcrumb"],
    ["Button", "button"],
    ["Callout", "callout"],
    ["Card", "card"],
    ["Checkbox", "checkbox"],
    ["Collapsible", "collapsible"],
    ["Combobox", "combobox"],
    ["Command", "command"],
    ["Confirm", "confirm"],
    ["Date picker", "date-picker"],
    ["Dialog", "dialog"],
    ["Dropdown menu", "dropdown-menu"],
    ["Empty", "empty"],
    ["Error state", "error-state"],
    ["Error summary", "error-summary"],
    ["Field", "field"],
    ["File upload", "file-upload"],
    ["Floating action", "floating-action"],
    ["Input", "input"],
    ["Kbd", "kbd"],
    ["Label", "label"],
    ["List row", "list-row"],
    ["List section", "list-section"],
    ["Monogram", "monogram"],
    ["Multi-select", "multi-select"],
    ["Native select", "native-select"],
    ["Number input", "number-input"],
    ["Page header", "page-header"],
    ["Pagination", "pagination"],
    ["Password input", "password-input"],
    ["Popover", "popover"],
    ["Progress", "progress"],
    ["Property list", "property-list"],
    ["Radio group", "radio-group"],
    ["Responsive dialog", "responsive-dialog"],
    ["Search input", "search-input"],
    ["Segmented control", "segmented-control"],
    ["Select", "select"],
    ["Sheet", "sheet"],
    ["Sidebar", "sidebar"],
    ["Skeleton", "skeleton"],
    ["Sonner (toasts)", "sonner"],
    ["Spinner", "spinner"],
    ["Stat", "stat"],
    ["Status dot", "status-dot"],
    ["Switch", "switch"],
    ["Tab bar", "tab-bar"],
    ["Table", "table"],
    ["Tabs", "tabs"],
    ["Textarea", "textarea"],
    ["Theme toggle", "theme-toggle"],
    ["Tooltip", "tooltip"],
    ["Undo notice", "undo-notice"]
].map(([label, slug]) => ({ label: label!, link: `/components/${slug}.html` }));

/**
 * The site's menu, for its two readers: the profile (anyone making something branded) first, then
 * what developers build with.
 */
export const NAV: NavSection[] = [
    {
        label: "Profile",
        icon: Palette,
        items: [
            { label: "Logo", link: "/profile/logo.html" },
            { label: "Colours", link: "/profile/colours.html" },
            { label: "Typography", link: "/profile/typography.html" }
        ]
    },
    {
        label: "Foundations",
        icon: BookOpen,
        items: [
            { label: "Install", link: "/foundations/install.html" },
            { label: "Theme", link: "/foundations/theme.html" },
            { label: "Tokens", link: "/foundations/tokens.html" },
            { label: "Stacking", link: "/foundations/stacking.html" },
            { label: "Light and dark", link: "/foundations/light-and-dark.html" },
            { label: "Words", link: "/foundations/words.html" }
        ]
    },
    {
        label: "Patterns",
        icon: LayoutTemplate,
        items: [
            { label: "Page layout", link: "/patterns/layout.html" },
            { label: "A settings form", link: "/patterns/settings-form.html" },
            { label: "Loading and errors", link: "/patterns/loading-and-errors.html" }
        ]
    },
    { label: "Components", icon: Boxes, items: [{ label: "Overview", link: "/components/index.html" }, ...COMPONENTS] }
];

/** The section a page is in, for the top bar's trail. */
export function sectionOf (path: string): NavSection | undefined {
    return NAV.find(section => section.items.some(item => item.link === path));
}
