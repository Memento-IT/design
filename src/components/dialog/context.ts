import { computed, inject, provide, ref, useId, type ComputedRef, type InjectionKey, type Ref } from "vue";
import { buttonVariants } from "../button";
import { cn } from "../../lib/utils";

/**
 * What a `Dialog` (or `AlertDialog`) root shares with its parts: the open state, and the ids the
 * content's `aria-labelledby` / `aria-describedby` point at, which the title and description carry.
 */
export interface DialogContext {
    open: ComputedRef<boolean>
    setOpen: (open: boolean) => void
    modal: ComputedRef<boolean>
    titleId: string
    descriptionId: string
    contentId: string
    /** An alert dialog's cancel button: what takes the focus when it opens. */
    cancel: Ref<HTMLElement | undefined>
    /**
     * An alert dialog's action is in flight (it returned a promise): the dialog stays open, Escape
     * and the cancel do nothing, until it settles.
     */
    busy: Ref<boolean>
}

/** The open dialogs, innermost last. */
export const openDialogs: symbol[] = [];

const KEY: InjectionKey<DialogContext> = Symbol("dialog");

export interface DialogRootProps {
    open?: boolean
    defaultOpen?: boolean
    modal?: boolean
}

/** The root's state: controlled through `v-model:open`, or its own from `default-open`. */
export function provideDialog (props: DialogRootProps, emit: (e: "update:open", open: boolean) => void): DialogContext {
    const local = ref(props.defaultOpen ?? false);
    const id = useId();
    const ctx: DialogContext = {
        open: computed(() => props.open ?? local.value),
        setOpen (open) {
            local.value = open;
            emit("update:open", open);
        },
        modal: computed(() => props.modal ?? true),
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
        contentId: `${id}-content`,
        cancel: ref(),
        busy: ref(false),
    };
    provide(KEY, ctx);
    return ctx;
}

export function useDialog (part: string): DialogContext {
    const ctx = inject(KEY, null);
    if (!ctx) throw new Error(`<${part}> must be used within <Dialog> or <AlertDialog>`);
    return ctx;
}

/**
 * The backdrop's look, on the open dialog's mask (and on a standalone `DialogOverlay`). The mask
 * holds the panel, so it fades its colour, not its opacity: an opacity fade would fade the panel
 * with it, on top of the panel's own. It fades with the panel, over the panel's 200 ms; `starting:`
 * is the colour it comes from when the mask is inserted, `data-[state=closed]` the one it leaves
 * to. Under reduced motion it fades with the panel too (theme.css, `data-reduced-motion`).
 */
export const overlayClass =
    "fixed inset-0 z-(--z-modal) bg-scrim transition-[background-color] duration-(--motion-base) ease-[ease] starting:bg-transparent data-[state=closed]:bg-transparent";

/**
 * A sheet's backdrop: on the sheet's own curve and times (`ease-drawer`, 400 ms in, 300 ms out),
 * so it is not dark before the panel has arrived nor gone before it has left; lighter behind a
 * sheet from the side (`--scrim-beside`), which is read against the page beside it.
 */
export const sheetOverlayClass = (side: "top" | "right" | "bottom" | "left"): string => cn(
    overlayClass,
    "ease-drawer duration-(--motion-drawer-in) data-[state=closed]:duration-(--motion-drawer-out)",
    (side === "left" || side === "right") && "bg-scrim-beside",
);

/**
 * The ✕ of a dialog or a sheet: the ghost icon button (32 px, the drawing every icon button has)
 * in the corner, with a 44 px hit area under a mouse too, which a touch screen gets from the
 * button itself: alone in its corner, it cannot take another control's press.
 */
export const closeButtonClass = cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "absolute text-muted-foreground hover:text-foreground",
    "pointer-fine:after:absolute pointer-fine:after:-inset-1.5 pointer-fine:after:content-['']",
);

/** The centred panel's look, shared by `DialogContent` and `AlertDialogContent`. */
export const contentClass =
    "bg-popover data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-(--z-modal) grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-xl border p-6 shadow-lg duration-(--motion-base) sm:max-w-lg";
