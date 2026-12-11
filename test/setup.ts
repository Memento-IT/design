// What OpenVue and vueuse reach for and happy-dom lacks (or answers differently from a browser),
// for the `components` project only. The `lib` tests run in node and never load this.
import { config, enableAutoUnmount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { afterEach, vi } from "vitest";
import { matchMedia, resetViewport } from "./viewport";

// As main.ts installs it: OpenVue's behaviour, unstyled, so a mounted wrapper renders our classes.
config.global.plugins.push([OpenVue, { unstyled: true, ripple: false, zIndex: { modal: 50, overlay: 60, menu: 60, tooltip: 70 } }]);

Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: matchMedia });
resetViewport();

class ResizeObserverStub {
    observe (): void {}
    unobserve (): void {}
    disconnect (): void {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

// Nothing is laid out, so everything is "on screen": an observed element is reported visible at
// once (the Code tab renders a file's diff only once it scrolls near).
class IntersectionObserverStub {
    constructor (private readonly callback: IntersectionObserverCallback) {}
    observe (target: Element): void {
        queueMicrotask(() => this.callback([{ target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
    }
    unobserve (): void {}
    disconnect (): void {}
    takeRecords (): IntersectionObserverEntry[] {
        return [];
    }
}
Object.defineProperty(window, "IntersectionObserver", { configurable: true, writable: true, value: IntersectionObserverStub });

if (typeof globalThis.PointerEvent === "undefined") {
    class PointerEventStub extends MouseEvent {
        readonly pointerId: number;
        readonly pointerType: string;
        readonly isPrimary: boolean;
        constructor (type: string, init: PointerEventInit = {}) {
            super(type, init);
            this.pointerId = init.pointerId ?? 1;
            this.pointerType = init.pointerType ?? "mouse";
            this.isPrimary = init.isPrimary ?? true;
        }
    }
    globalThis.PointerEvent = PointerEventStub as unknown as typeof PointerEvent;
}

// Pointer capture and scrolling are no-ops in a document that is never laid out.
const captured = new WeakMap<Element, Set<number>>();
Element.prototype.setPointerCapture = function (this: Element, id: number) {
    captured.set(this, (captured.get(this) ?? new Set()).add(id));
};
Element.prototype.releasePointerCapture = function (this: Element, id: number) {
    captured.get(this)?.delete(id);
};
Element.prototype.hasPointerCapture = function (this: Element, id: number) {
    return captured.get(this)?.has(id) ?? false;
};
Element.prototype.scrollIntoView = function () {};

// Registered first so it runs last (afterEach hooks run last-registered first): the wrapper
// unmounts while the body still holds what it teleported there (a dialog's portal) and a page with
// several root nodes (a fragment) its anchors, then the body is emptied.
afterEach(() => {
    vi.useRealTimers();
    resetViewport();
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = "";
});
enableAutoUnmount(afterEach);
