// What a link to a field does: open what hides it, put the focus in it, bring it into view.

/** What can take the focus inside a field's box, first match first. */
const FOCUSABLE = [
    "input:not([disabled]):not([type=hidden]):not([aria-hidden=\"true\"])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "button:not([disabled])",
    "[role=checkbox]:not([aria-disabled=true])",
    "[role=switch]:not([aria-disabled=true])",
    "[role=radio]:not([aria-disabled=true])",
    "[role=combobox]:not([aria-disabled=true])",
    "[tabindex]:not([tabindex=\"-1\"])",
].join(", ");

/**
 * Moves the focus to the field with this id (a `Field`'s `id`, which is its control's): every closed
 * `<details>` around it opens first (a field folded away cannot take the focus), the focus goes to
 * the element itself when it can take it, else to the first control inside it (the picked radio of
 * a group first), else to the element made focusable for it; then it is scrolled to the middle of
 * the window, so its label above and its error below are both in view. False when no element has
 * the id.
 */
export function focusField (id: string): boolean {
    const element = document.getElementById(id);
    if (!element) return false;
    for (let details = element.closest("details"); details; details = details.parentElement?.closest("details") ?? null) {
        if (!details.open) details.open = true;
    }
    const control = element.matches(FOCUSABLE)
        ? element
        : element.querySelector<HTMLElement>("input[type=radio]:checked:not([disabled])") ?? element.querySelector<HTMLElement>(FOCUSABLE);
    if (!control && !element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
    const target = control ?? element;
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: "center" });
    return true;
}
