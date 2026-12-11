// The page behind an open modal does not scroll. OpenVue's own lock is a body class whose CSS
// ships with its styled mode only, so unstyled it does nothing: this is reka's, counted so nested
// dialogs release the page only when the last one closes.
let locks = 0;
let overflow = "";

export function lockScroll (): void {
    if (locks++ > 0) return;
    const body = document.body;
    overflow = body.style.overflow;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) {
        body.style.paddingRight = `${scrollbar}px`;
        document.documentElement.style.setProperty("--scrollbar-width", `${scrollbar}px`);
    }
    body.style.overflow = "hidden";
}

export function unlockScroll (): void {
    if (locks === 0 || --locks > 0) return;
    const body = document.body;
    body.style.paddingRight = "";
    document.documentElement.style.removeProperty("--scrollbar-width");
    body.style.overflow = overflow;
}
