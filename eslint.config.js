import config from "@drwade/eslint-config";
import ui from "@drwade/eslint-config/ui";

export default [
    ...config,
    // Colours come from the tokens in src/styles/theme.css, never typed in place (handbook ci.md, UI gates).
    ...ui,
    // Optional props are optional: undefined is their default (TypeScript says so).
    {
        files: ["**/*.vue"],
        rules: {
            "vue/require-default-prop": "off",
            // Never move an element's text onto lines of its own: Vue condenses the newlines into
            // spaces, which change what renders (a breadcrumb's "/" became " / ").
            "vue/singleline-html-element-content-newline": "off",
            "vue/multiline-html-element-content-newline": "off"
        }
    },
    { ignores: ["**/dist/**", "**/coverage/**", "**/.vitepress/cache/**", "**/.vitepress/dist/**"] }
];
