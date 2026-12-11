import { ref, watch } from "vue";

/**
 * Light / Dark / System, stored per browser. The class (`.dark` on <html>) is what the tokens read,
 * so the choice wins over `prefers-color-scheme`. An app sets its own storage key and default once,
 * before anything calls `useTheme()` (`configureTheme`), and applies the same rule in an inline
 * script in index.html before the first paint (`themeScript()` gives it), so the page never flashes
 * the other theme.
 */
export type ThemeMode = "system" | "light" | "dark";

export const THEME_MODES: readonly ThemeMode[] = ["system", "light", "dark"];

export interface ThemeOptions {
    /** localStorage key of the choice. Default `theme`; give each app its own. */
    storageKey?: string
    /** What a browser that never chose gets. Default `system`. */
    defaultMode?: ThemeMode
}

const options: Required<ThemeOptions> = { storageKey: "theme", defaultMode: "system" };

export function parseMode (value: unknown): ThemeMode {
    return value === "light" || value === "dark" ? value : "system";
}

export function resolveTheme (mode: ThemeMode, prefersDark: boolean): "light" | "dark" {
    return mode === "system" ? (prefersDark ? "dark" : "light") : mode;
}

/** The stored choice; none (or storage refused) is the default. */
export function storedMode (raw: string | null, defaultMode: ThemeMode = options.defaultMode): ThemeMode {
    return raw === null ? defaultMode : parseMode(raw);
}

function stored (): ThemeMode {
    try {
        return storedMode(localStorage.getItem(options.storageKey));
    } catch {
        return options.defaultMode;
    }
}

const mode = ref<ThemeMode>(options.defaultMode);
let started = false;

/** Sets the app's storage key and default; call it once, before the first `useTheme()`. */
export function configureTheme (next: ThemeOptions): void {
    if (started) throw new Error("configureTheme() must run before the first useTheme()");
    Object.assign(options, next);
}

/** The app's choices, for code that must agree with them (index.html's script, tests). */
export function themeOptions (): Readonly<Required<ThemeOptions>> {
    return options;
}

/**
 * The inline script for index.html's <head>: applies the stored choice before the first paint.
 * Keep it in step with `apply()` below.
 */
export function themeScript (opts: ThemeOptions = {}): string {
    const { storageKey, defaultMode } = { ...options, ...opts };
    return `(()=>{let m;try{m=localStorage.getItem(${JSON.stringify(storageKey)})}catch{}m=m===null||m===undefined?${JSON.stringify(defaultMode)}:(m==='light'||m==='dark'?m:'system');const d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light'})()`;
}

function apply (): void {
    const dark = resolveTheme(mode.value, window.matchMedia("(prefers-color-scheme: dark)").matches) === "dark";
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

/** The theme mode, shared by every caller; setting it saves it and applies it. */
export function useTheme () {
    if (!started && typeof window !== "undefined") {
        started = true;
        mode.value = stored();
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
            if (mode.value === "system") apply();
        });
        watch(mode, m => {
            try {
                // System is stored too: an absent key means the default.
                localStorage.setItem(options.storageKey, m);
            } catch {
                // storage refused (private mode): the choice lasts for this page only
            }
            apply();
        });
        apply();
    }
    return { mode };
}
