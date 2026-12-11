import { nextTick } from "vue";

/*
 * Drag to dismiss, for the bottom sheet (ported from TIM's SheetOrDialog). A press on the grab
 * handle or the header that travels 4px becomes a drag (less stays a tap); the panel follows the
 * finger down, and gives a little with rising resistance upwards (or downwards when it may not be
 * dismissed). Let go past 30% of its height, or with a downward flick, and it closes through the
 * dialog's own state, so `update:open` says so; otherwise it springs back. When the app keeps it
 * open (an unsaved form it asks about first), it springs back too. Under reduced motion it goes
 * back without the spring.
 */

/** Travel before a press becomes a drag: taps stay taps. */
export const DRAG_START = 4;
/** The share of the panel's height past which letting go dismisses it. */
export const DISMISS_RATIO = 0.3;
/** A flick: the last 100 ms of the drag faster than this, in px/ms. */
export const FLICK_VELOCITY = 0.5;
const SAMPLE_MS = 100;
const SETTLE = "transform 300ms var(--ease-drawer)";

/** Where a press may start a drag: the handle, or the header, when it is the panel's own child. */
const GRIP = "[data-slot=sheet-handle], [data-slot=sheet-header]";
/** The header's controls keep their press. */
const CONTROL = "button, a, input, textarea, select, label, [role=button], [contenteditable]";

/** Upwards (or a blocked dismiss): at most 16px, harder the further. */
export const resist = (dy: number): number => Math.sign(dy) * 16 * (1 - Math.exp(-Math.abs(dy) / 60));

interface Drag {
    pointerId: number
    startY: number
    offset: number
    dragging: boolean
    samples: { y: number; t: number }[]
    panel: HTMLElement
}

export function useSheetDrag (options: {
    enabled: () => boolean
    dismissable: () => boolean
    dismiss: () => void
    isOpen: () => boolean
}) {
    let drag: Drag | null = null;

    const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function settle (panel: HTMLElement) {
        if (reducedMotion()) {
            panel.style.transition = "";
            panel.style.transform = "";
            return;
        }
        panel.style.transition = SETTLE;
        panel.style.transform = "";
        panel.addEventListener("transitionend", () => (panel.style.transition = ""), { once: true });
    }

    function onPointerDown (event: PointerEvent) {
        if (!options.enabled() || drag || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
        const panel = event.currentTarget as HTMLElement;
        const target = event.target as Element;
        if (target.closest(CONTROL)) return;
        const grip = [...panel.children].some(el => el.matches(GRIP) && el.contains(target));
        if (!grip) return;
        drag = { pointerId: event.pointerId, startY: event.clientY, offset: 0, dragging: false, samples: [{ y: event.clientY, t: event.timeStamp }], panel };
    }

    function onPointerMove (event: PointerEvent) {
        if (!drag || event.pointerId !== drag.pointerId) return;
        const dy = event.clientY - drag.startY;
        if (!drag.dragging) {
            if (Math.abs(dy) < DRAG_START) return;
            drag.dragging = true;
            drag.panel.style.transition = "none";
            // From here the moves are the sheet's, even when the finger leaves it (a mouse is not
            // captured implicitly).
            drag.panel.setPointerCapture?.(event.pointerId);
        }
        drag.offset = dy > 0 && options.dismissable() ? dy : resist(dy);
        drag.panel.style.transform = `translate3d(0, ${drag.offset}px, 0)`;
        drag.samples.push({ y: event.clientY, t: event.timeStamp });
        while (drag.samples.length > 2 && event.timeStamp - drag.samples[0]!.t > SAMPLE_MS) drag.samples.shift();
    }

    function onPointerUp (event: PointerEvent) {
        if (!drag || event.pointerId !== drag.pointerId) return;
        const { panel, offset, dragging, samples } = drag;
        drag = null;
        if (!dragging) return;
        panel.releasePointerCapture?.(event.pointerId);
        const first = samples[0]!;
        const velocity = (event.clientY - first.y) / Math.max(1, event.timeStamp - first.t);
        const dismiss = options.dismissable() && offset > 0
            && (offset > panel.offsetHeight * DISMISS_RATIO || (offset > 10 && velocity > FLICK_VELOCITY));
        if (!dismiss) return settle(panel);
        // The exit keyframes declare only where they end, so they start from here: the sheet
        // carries on down from the finger.
        panel.style.transition = "";
        options.dismiss();
        // The app kept it open (it asks first): back in place.
        void nextTick(() => {
            if (options.isOpen() && panel.isConnected) settle(panel);
        });
    }

    // The browser took the gesture over: no position to trust, so never a dismiss.
    function onPointerCancel (event: PointerEvent) {
        if (!drag || event.pointerId !== drag.pointerId) return;
        const { panel, dragging } = drag;
        drag = null;
        if (dragging) settle(panel);
    }

    return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
