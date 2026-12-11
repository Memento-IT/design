import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [vue()],
    test: {
        projects: [
            // The profile and pure logic, in node.
            { extends: true, test: { name: "node", include: ["test/**/*.spec.ts"], environment: "node" } },
            // The components, mounted in happy-dom with OpenVue installed unstyled (test/setup.ts).
            {
                extends: true,
                test: { name: "components", include: ["src/**/*.test.ts"], environment: "happy-dom", setupFiles: ["test/setup.ts"], unstubGlobals: true }
            }
        ]
    }
});
