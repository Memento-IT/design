import config from "@drwade/eslint-config";
import ui from "@drwade/eslint-config/ui";

export default [
    ...config,
    // Colours come from the tokens in src/styles/theme.css, never typed in place (handbook ci.md, UI gates).
    ...ui,
    // Optional props are optional: undefined is their default (TypeScript says so).
    { files: ["**/*.vue"], rules: { "vue/require-default-prop": "off" } },
    { ignores: ["**/dist/**", "**/coverage/**", "**/.vitepress/cache/**", "**/.vitepress/dist/**"] }
];
