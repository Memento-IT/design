// The site's theme: no VitePress default theme, only the kit, set up as the README sets up an app:
// OpenVue for the behaviour, unstyled, on the kit's stacking scale; the theme stored under the
// site's own key.
import OpenVue from "openvue/config";
import type { Theme } from "vitepress";

import { configureTheme, themeOptions } from "@memento/ui";

import Demo from "./Demo.vue";
import Layout from "./Layout.vue";
import Swatch from "./Swatch.vue";

import "./style.css";

export const THEME_KEY = "memento-design-theme";
// Once per page load (a hot reload of this file runs it again, after `useTheme()` has started).
if (themeOptions().storageKey !== THEME_KEY) configureTheme({ storageKey: THEME_KEY });

export default {
    Layout,
    enhanceApp ({ app }) {
        app.use(OpenVue, { unstyled: true, ripple: false, zIndex: { modal: 50, overlay: 60, menu: 60, tooltip: 70 } });
        app.component("Demo", Demo);
        app.component("Swatch", Swatch);
    }
} satisfies Theme;
