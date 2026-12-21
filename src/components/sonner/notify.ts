import { toast, type ExternalToast, type ToastT } from "vue-sonner";

/*
 * One toast behaviour for every app, on vue-sonner (Playout's rules, which held up on live screens):
 *
 * - An error, or a warning, stays until it is closed: one that leaves by itself is missed by a
 *   reader looking elsewhere, and then nothing on screen says the action failed.
 * - A success or an info leaves after 5 s, 10 s when it carries an Undo (the button has to be
 *   reached first); the clock stops while the pointer is over the stack or the focus is in it
 *   (the kit's `Toaster`).
 * - The same message again (a retry that fails again) refreshes the toast on screen instead of
 *   stacking a copy: it is read again and its clock starts again. A toast with an Undo is never
 *   merged: each Undo takes back its own action.
 * - At most `NOTIFY_LIMIT` on screen. The oldest one that leaves by itself goes first; an error or a
 *   warning goes only when the stack holds nothing else.
 * - A toast never takes the focus. The `Toaster` reads each one out: errors assertively, the rest
 *   politely.
 */

/** Toasts on screen at once. */
export const NOTIFY_LIMIT = 4;
/** How long a success or an info stays, not counting the time it is hovered or focused. */
export const NOTIFY_DURATION = 5000;
/** How long one with an Undo stays: the button has to be reached first. */
export const NOTIFY_UNDO_DURATION = 10_000;

export type NotifyKind = "success" | "info" | "warning" | "error";
export type NotifyId = string | number;

export interface NotifyOptions {
    /** A second line: what, where, or what to do about it. */
    description?: string
    /**
     * Where the toast is kept: a toast raised again under the same id replaces it in place (an app's
     * one "notice" slot). By default its kind and message, so the same message refreshes itself.
     */
    id?: NotifyId
    /** One button on the toast («Try again», «Open»); pressing it closes the toast. */
    action?: { label: string; onClick: () => void }
    /** The toast's `data-testid`. */
    testId?: string
}

export interface NotifyUndoOptions extends NotifyOptions {
    /**
     * Takes the action back. The toast shows an Undo button and a bar that counts down its time
     * (`NOTIFY_UNDO_DURATION`); pressing Undo calls this and closes the toast. Takes the place of
     * `action`.
     */
    undo?: () => unknown
    /** The Undo button's word; by default the app's locale (`memento.undo`), else "Undo". */
    undoLabel?: string
}

/** The kit's words the `Toaster` takes from the app's locale, for toasts raised outside a component. */
export const notifyWords = { undo: "Undo" };

interface Live { sonnerId: NotifyId; duration: number }
/** The toasts raised here, by the caller's id: vue-sonner's id for it and its duration. */
const live = new Map<NotifyId, Live>();
/** When each of vue-sonner's toasts was last raised here, to find the oldest. */
const raisedAt = new Map<NotifyId, number>();
let clock = 0;

const active = () => toast.getToasts() as ToastT[];
const isActive = (id: NotifyId) => active().some(t => t.id === id);

function raise (kind: NotifyKind, message: string, options: NotifyUndoOptions = {}): NotifyId {
    const { undo, undoLabel, description, action, testId } = options;
    const untimed = kind === "error" || kind === "warning";
    const duration = untimed ? Number.POSITIVE_INFINITY : undo ? NOTIFY_UNDO_DURATION : NOTIFY_DURATION;
    const key = options.id ?? (undo ? `notify-undo-${++clock}` : `${kind}:${message}`);

    // Refreshed in place when it is still on screen and keeps its clock's length. vue-sonner keeps a
    // toast's remaining time when it is replaced, so one that changes length (an error turned
    // success under one id) is closed and raised as a new toast; so is one that has left, which
    // vue-sonner would merge with the old one's options.
    const previous = live.get(key);
    const refresh = previous !== undefined && previous.duration === duration && isActive(previous.sonnerId);
    if (previous && !refresh && isActive(previous.sonnerId)) toast.dismiss(previous.sonnerId);
    const sonnerId = refresh ? previous.sonnerId : `${String(key)}#${++clock}`;
    live.set(key, { sonnerId, duration });
    raisedAt.set(sonnerId, ++clock);

    const button = undo
        ? { label: undoLabel ?? notifyWords.undo, onClick: () => void undo() }
        : action ? { label: action.label, onClick: () => action.onClick() } : undefined;
    // Every option set, even to nothing: a toast replaced under its id keeps what is not overridden.
    const data: ExternalToast = {
        id: sonnerId,
        description,
        duration,
        closeButton: true,
        action: button,
        testId,
        class: undo ? "toast-undo" : undefined,
        style: undo ? { "--toast-duration": `${duration}ms` } : undefined,
    };
    toast[kind](message, data);
    trim(sonnerId);
    return key;
}

/** Closes the oldest toasts past `NOTIFY_LIMIT`, those that leave by themselves first; never `kept`. */
function trim (kept: NotifyId) {
    const rank = (t: ToastT, index: number) => raisedAt.get(t.id) ?? index - Number.MAX_SAFE_INTEGER;
    let on = active().map((t, index) => ({ t, rank: rank(t, index) }));
    while (on.length > NOTIFY_LIMIT) {
        const others = on.filter(({ t }) => t.id !== kept);
        const timed = others.filter(({ t }) => Number.isFinite(t.duration ?? NOTIFY_DURATION));
        const oldest = (timed.length ? timed : others).reduce((a, b) => (b.rank < a.rank ? b : a));
        toast.dismiss(oldest.t.id);
        on = on.filter(entry => entry !== oldest);
    }
    // Forget what has left.
    const ids = new Set(active().map(t => t.id));
    for (const [key, { sonnerId }] of live) if (!ids.has(sonnerId)) live.delete(key);
    for (const id of raisedAt.keys()) if (!ids.has(id)) raisedAt.delete(id);
}

/**
 * The kit's toasts. Each returns the toast's id, for `notify.dismiss`.
 *
 *     notify.success("Ticket #4821 archived", { undo: () => restore(4821) });
 *     notify.error("Could not reach srv-mail-01", { description: "The server did not answer." });
 */
export const notify = {
    /** Done. Only when the page does not show the result itself. Leaves after 5 s (10 s with `undo`). */
    success: (message: string, options?: NotifyUndoOptions) => raise("success", message, options),
    /** A neutral status ("Backup started"). Leaves after 5 s (10 s with `undo`). */
    info: (message: string, options?: NotifyUndoOptions) => raise("info", message, options),
    /** Something that waits on the reader. Stays until closed. */
    warning: (message: string, options?: NotifyOptions) => raise("warning", message, options),
    /** Broken. Stays until closed, and is read out at once. */
    error: (message: string, options?: NotifyOptions) => raise("error", message, options),
    /** Closes the toast with this id (as `notify.*` returned it, or as given), or every toast. */
    dismiss (id?: NotifyId): void {
        if (id === undefined) {
            // One by one: vue-sonner's dismiss-all does not mark them gone (`toast.getToasts()`).
            for (const t of active()) toast.dismiss(t.id);
            live.clear();
            raisedAt.clear();
            return;
        }
        toast.dismiss(live.get(id)?.sonnerId ?? id);
        live.delete(id);
    },
};
