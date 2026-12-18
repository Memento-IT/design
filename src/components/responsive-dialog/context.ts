import { inject, type Component, type InjectionKey, type Ref } from "vue";

/** What the open panel is drawn as: a phone's bottom sheet, a centred dialog, or a sheet from the side. */
export type ResponsiveDialogVariant = "sheet" | "dialog" | "drawer";

/** The desktop surface's width: 26, 32, 42 or 56 rem, up to the window's. */
export type ResponsiveDialogSize = "sm" | "md" | "lg" | "xl";

/** A panel pushed over the dialog's own content (a picker, a step): it slides in from the right. */
export interface ResponsiveDialogFrame {
    id: string
    /** The header's title while it shows. */
    title: string
    description?: string
    component: Component
    /** Bound to the component: props, and `onX` listeners for its events. */
    props?: Record<string, unknown>
}

/**
 * What a `ResponsiveDialog` shares with what it holds (`useResponsiveDialog()`): how it is drawn,
 * a close that asks `beforeClose` first, and the panel stack.
 */
export interface ResponsiveDialogApi {
    variant: Readonly<Ref<ResponsiveDialogVariant>>
    /** Close it the way the reader would: `beforeClose` is asked first. Resolves to whether it closed. */
    close: () => Promise<boolean>
    /** The pushed panels, the one showing last. Empty: the dialog's own content shows. */
    frames: Readonly<Ref<readonly ResponsiveDialogFrame[]>>
    /** Push a panel over the content; the header gets a back button. */
    push: (frame: Omit<ResponsiveDialogFrame, "id"> & { id?: string }) => void
    /** Back to the panel under the top one. */
    pop: () => void
    /** Back to the dialog's own content. */
    reset: () => void
}

export const RESPONSIVE_DIALOG_KEY: InjectionKey<ResponsiveDialogApi> = Symbol("responsive-dialog");

/**
 * The `ResponsiveDialog` around the calling component, or `undefined` outside one: a picker that
 * pushes itself as a panel when it is inside one, and opens its own dialog when it is not.
 */
export function useResponsiveDialog (): ResponsiveDialogApi | undefined {
    return inject(RESPONSIVE_DIALOG_KEY, undefined);
}

/*
 * The open responsive dialogs, innermost last, for a phone's back button (`handleBackButton`).
 */
interface BackTarget {
    back: () => void
}
export const backTargets: BackTarget[] = [];

/**
 * A phone's back button (Android's, through Capacitor's `backButton` event or the app's own
 * wiring): the innermost open `ResponsiveDialog` takes the press. It steps out of a pushed panel
 * first, else closes, asking `beforeClose` (one that may not be dismissed stays, the press taken). Returns false when none is open, so the app goes back
 * in its history instead.
 */
export function handleBackButton (): boolean {
    const top = backTargets.at(-1);
    if (!top) return false;
    top.back();
    return true;
}
