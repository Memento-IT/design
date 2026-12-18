// What a Vite app needs to load @memento/ui, for its vite.config.ts (and Vitest's):
//
//   import { mementoUiOptimizeDeps } from "@memento/ui/vite";
//   export default defineConfig({ optimizeDeps: mementoUiOptimizeDeps, test: { server: { deps: { inline: ["@memento/ui"] } } } });
//
// - `exclude`: the package is .vue and .ts source, which the dependency pre-bundler cannot read; the
//   app's own plugins compile it (and Vitest must inline it for the same reason).
// - `include`: Vite's import scan does not enter an excluded package, so the modules the kit imports
//   would only be found when a page first loads one, and Vite would re-bundle and reload the page.
//   test/vite.spec.ts fails when a kit import is missing here.

/** Every bare module src/ imports, except vue and vue-router (the app's own). */
export const MEMENTO_UI_IMPORTS = [
    "@floating-ui/dom",
    "@vueuse/core",
    "class-variance-authority",
    "clsx",
    "lucide-vue-next",
    "openvue/accordion",
    "openvue/accordioncontent",
    "openvue/accordionheader",
    "openvue/accordionpanel",
    "openvue/autocomplete",
    "openvue/breadcrumb",
    "openvue/button",
    "openvue/checkbox",
    "openvue/config",
    "openvue/datepicker",
    "openvue/dialog",
    "openvue/inputnumber",
    "openvue/inputtext",
    "openvue/listbox",
    "openvue/menu",
    "openvue/menuitem",
    "openvue/message",
    "openvue/multiselect",
    "openvue/password",
    "openvue/popover",
    "openvue/radiobutton",
    "openvue/radiobuttongroup",
    "openvue/select",
    "openvue/selectbutton",
    "openvue/skeleton",
    "openvue/tab",
    "openvue/tablist",
    "openvue/tabpanel",
    "openvue/tabs",
    "openvue/tag",
    "openvue/textarea",
    "openvue/togglebutton",
    "openvue/toggleswitch",
    "tailwind-merge",
    "vue-sonner"
];

export const mementoUiOptimizeDeps = {
    exclude: ["@memento/ui"],
    include: [...MEMENTO_UI_IMPORTS]
};
