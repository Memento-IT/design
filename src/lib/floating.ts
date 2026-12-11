import { arrow, autoUpdate, computePosition, flip, offset, shift, size, type Placement } from "@floating-ui/dom";
import { onBeforeUnmount, toValue, type MaybeRefOrGetter } from "vue";

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";

export interface FloatingOptions {
    /** Which side of the anchor the panel opens on; it flips to the other when there is no room. */
    side?: Side
    align?: Align
    /** Gap between anchor and panel, px. */
    sideOffset?: number
    /** Shift along the anchor's edge, px. */
    alignOffset?: number
    /** Space kept from the viewport's edges, px. */
    collisionPadding?: number
    /**
   * An arrow inside the panel (a tooltip's): it gets `left` (top/bottom) or `top` (left/right) to
   * point at the anchor's centre, and is hidden when the panel was shifted too far for that, as reka's.
   */
    arrow?: HTMLElement | null
}

/**
 * Places a floating panel (a menu, a popover, a tooltip, a select's list) against its anchor, and
 * keeps it there while the page scrolls or resizes, on @floating-ui/dom, the engine reka used. OpenVue
 * only puts its overlays below and left-aligned; the kit's panels open on any side, align, flip at the
 * viewport's edge and shrink to the room left.
 *
 * On the panel it writes `top`/`left` (fixed), `data-side` and `data-align` (the side it ended up on,
 * for the `data-[side=…]:slide-in-from-…` motion), and three variables the classes may read:
 * `--floating-transform-origin` (scale from the anchor), `--floating-available-height` and
 * `--floating-available-width` (cap the panel to the room left), `--floating-anchor-width`.
 *
 * Call `place(anchor, panel)` once the panel is in the DOM (OpenVue's transition `onEnter`, or
 * `nextTick` after opening); it returns, and also runs on unmount, the stop.
 */
export function useFloating (options: MaybeRefOrGetter<FloatingOptions> = {}) {
    let stop: (() => void) | undefined;

    function place (anchor: Element, panel: HTMLElement): () => void {
        release();
        panel.style.position = "fixed";
        const update = async () => {
            const { side = "bottom", align = "center", sideOffset = 4, alignOffset = 0, collisionPadding = 8, arrow: arrowEl } = toValue(options);
            const placement = (align === "center" ? side : `${side}-${align}`) as Placement;
            const { x, y, placement: final, middlewareData } = await computePosition(anchor, panel, {
                strategy: "fixed",
                placement,
                middleware: [
                    offset({ mainAxis: sideOffset, alignmentAxis: alignOffset }),
                    flip({ padding: collisionPadding }),
                    shift({ padding: collisionPadding }),
                    size({
                        padding: collisionPadding,
                        apply ({ availableWidth, availableHeight, rects }) {
                            panel.style.setProperty("--floating-available-width", `${Math.max(0, availableWidth)}px`);
                            panel.style.setProperty("--floating-available-height", `${Math.max(0, availableHeight)}px`);
                            panel.style.setProperty("--floating-anchor-width", `${rects.reference.width}px`);
                        },
                    }),
                    ...(arrowEl ? [arrow({ element: arrowEl })] : []),
                ],
            });
            // Whole pixels, as reka rounded: a fractional left blurs the text inside the panel.
            panel.style.left = `${Math.round(x)}px`;
            panel.style.top = `${Math.round(y)}px`;
            const [finalSide, finalAlign = "center"] = final.split("-") as [Side, Align?];
            panel.dataset["side"] = finalSide;
            panel.dataset["align"] = finalAlign;
            // The point of the anchor nearest the panel, in the panel's own coordinates.
            const a = anchor.getBoundingClientRect();
            const originX = finalSide === "left" ? "100%" : finalSide === "right" ? "0%" : `${a.left + a.width / 2 - Math.round(x)}px`;
            const originY = finalSide === "top" ? "100%" : finalSide === "bottom" ? "0%" : `${a.top + a.height / 2 - Math.round(y)}px`;
            panel.style.setProperty("--floating-transform-origin", `${originX} ${originY}`);
            if (arrowEl && middlewareData.arrow) {
                const { x: ax, y: ay, centerOffset } = middlewareData.arrow;
                arrowEl.style.left = ax ? `${ax}px` : "";
                arrowEl.style.top = ay ? `${ay}px` : "";
                arrowEl.style.visibility = centerOffset !== 0 ? "hidden" : "";
            }
        };
        stop = autoUpdate(anchor, panel, () => void update());
        return release;
    }

    function release () {
        stop?.();
        stop = undefined;
    }

    onBeforeUnmount(release);
    return { place, release };
}
