import { shallowReactive } from "vue";

/** One question, as `useConfirm()` asks it. */
export interface ConfirmOptions {
    /** The question: «Delete Ingrid Berg?». */
    title: string
    /** What is lost or what happens, one or two sentences under it. */
    description?: string
    /** The answer that goes on, named by what it does: «Delete the user». */
    confirmLabel: string
    /** The safe answer; `ConfirmHost`'s `cancel-label` when left out. */
    cancelLabel?: string
    /** The answer breaks or removes something: its button is red. */
    destructive?: boolean
    /** Anything the app's own `#details` slot on `ConfirmHost` draws (a record's recap). */
    data?: unknown
    /**
     * The work confirming does, when the dialog should wait for it. While its promise is pending
     * the button is busy and the dialog stays open; resolved, the answer is `true`. Rejected, the
     * dialog stays open for another try or a cancel (`false`): the app shows its error itself.
     */
    action?: () => unknown
}

export type Confirm = (options: ConfirmOptions) => Promise<boolean>;

export interface ConfirmRequest {
    id: number
    options: ConfirmOptions
    resolve: (answer: boolean) => void
}

/** Asked and not yet shown, oldest first. The mounted `ConfirmHost` takes them one at a time. */
export const pending = shallowReactive<ConfirmRequest[]>([]);

/** The mounted hosts, first mounted first: only the first one draws. */
export const hosts = shallowReactive<symbol[]>([]);

let seq = 0;

const confirm: Confirm = options => new Promise<boolean>(resolve => {
    // A question nobody will see is a bug in the app's setup; say so where its developer looks.
    // eslint-disable-next-line no-console
    if (hosts.length === 0) console.warn("[@memento/ui] useConfirm(): no <ConfirmHost> is mounted, so the question waits until one is.");
    pending.push({ id: ++seq, options, resolve });
});

/**
 * Asks a question in an alert dialog from code and waits for the answer: `true` when the reader
 * confirms, `false` when they cancel or press Escape. A question asked while another is open waits
 * its turn. Needs one `<ConfirmHost>` mounted near the app's root.
 *
 *   const confirm = useConfirm();
 *   if (await confirm({ title: "Delete Ingrid Berg?", confirmLabel: "Delete the user", destructive: true })) remove();
 */
export function useConfirm (): Confirm {
    return confirm;
}
