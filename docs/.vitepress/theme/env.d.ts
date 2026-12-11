/** VitePress's local search index (themeConfig.search.provider = "local"): one loader per locale. */
declare module "@localSearchIndex" {
    const index: Record<string, () => Promise<{ default: string }>>;
    export default index;
}
