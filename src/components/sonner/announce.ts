import { ref } from "vue";

export type Politeness = "polite" | "assertive";

/**
 * What screen readers are told: the kit's `Toaster` keeps two live regions in the page at all times
 * (one polite, one assertive) and shows this text in them. A region that is already in the page
 * when its text changes is read reliably; one inserted with its message (a toast sliding in) often
 * is not, and a toast that is a live region itself is read twice.
 */
export const announced = ref<Record<Politeness, string>>({ polite: "", assertive: "" });

/**
 * Has a screen reader say `text`, without moving the focus: politely (after what it is reading)
 * by default, `assertive` for an error. The same text twice in a row is read twice. Needs the
 * `Toaster` mounted; it reads every toast this way by itself.
 */
export function announce (text: string, politeness: Politeness = "polite"): void {
    if (!text) return;
    // Cleared first, then set on the next microtask, so a repeat is a change.
    announced.value = { ...announced.value, [politeness]: "" };
    queueMicrotask(() => {
        announced.value = { ...announced.value, [politeness]: text };
    });
}
