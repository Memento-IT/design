import type { RouteLocationRaw } from "vue-router";

export { default as PageHeader } from "./PageHeader.vue";

/** The way up from a detail page, on a phone. */
export interface PageHeaderBack {
    /** The page above, in the app's words: «Servers», «Fjord Logistikk AS». */
    label: string
    /** A route (drawn as a RouterLink). */
    to?: RouteLocationRaw
    /** A plain link, when the page above is not a route. */
    href?: string
}
