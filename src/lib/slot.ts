import { cloneVNode, Comment, defineComponent, Fragment, type VNode } from "vue";

/** The slot's nodes with fragments opened, comments dropped. */
function nodes (children: VNode[]): VNode[] {
    return children.flatMap(child =>
        child.type === Fragment && Array.isArray(child.children) ? nodes(child.children as VNode[]) : child.type === Comment ? [] : [child],
    );
}

/**
 * `as-child`: renders its one child with this component's attributes merged in (classes joined,
 * handlers chained), so a wrapper can lend its look and behaviour to a `RouterLink` or an `<a>`
 * instead of drawing its own element. OpenVue's own `asChild` hands the attributes to a scoped
 * slot instead, which would change every call site. It takes one child; others are dropped.
 */
export const Slot = defineComponent({
    name: "AsChild",
    inheritAttrs: false,
    setup (_, { slots, attrs }) {
        return () => {
            const [child] = nodes(slots["default"]?.() ?? []);
            if (!child) return null;
            return cloneVNode(child, attrs, true);
        };
    },
});
