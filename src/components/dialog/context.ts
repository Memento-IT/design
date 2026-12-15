import { computed, inject, provide, ref, useId, type ComputedRef, type InjectionKey, type Ref } from "vue";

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
 * with it, on top of the panel's own. 150 ms, as the fade it replaces; `starting:` is the colour it
 * comes from when the mask is inserted, `data-[state=closed]` the one it leaves to.
 */
export const overlayClass =
    "fixed inset-0 z-(--z-modal) bg-scrim transition-[background-color] duration-150 ease-[ease] starting:bg-transparent data-[state=closed]:bg-transparent motion-reduce:transition-none";

/** The centred panel's look, shared by `DialogContent` and `AlertDialogContent`. */
export const contentClass =
    "bg-popover data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-(--z-modal) grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-xl border p-6 shadow-lg duration-200 sm:max-w-lg";
