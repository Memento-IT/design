import type { HTMLAttributes } from "vue";

export { default as Breadcrumb } from "./Breadcrumb.vue";

/** One step of the trail. */
export interface BreadcrumbCrumb {
    label: string
    /** A route back up. The last crumb is the current page and is never a link. */
    to?: string
    /** A plain link, when the step is not a route. */
    href?: string
    /** Classes for this step's `<li>` (hide it below a breakpoint, let it shrink). */
    class?: HTMLAttributes["class"]
}
