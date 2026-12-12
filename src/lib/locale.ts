// The words a component shows by itself (a ✕'s name, a clear button's) come from the app: a prop
// when the caller passes one, else the app's OpenVue locale (`app.use(OpenVue, { locale })`), which
// an app sets once for its language, else English.
import { usePrimeVue } from "openvue/config";
import { computed, type ComputedRef } from "vue";

type Locale = Record<string, unknown> & { aria?: Record<string, unknown> };

/**
 * A word from the app's OpenVue locale, by its key there (`"aria.close"`, `"clear"`), unless the
 * caller gave one. Call it in `setup`.
 */
export function useLocaleWord (given: () => string | undefined, key: string, fallback: string): ComputedRef<string> {
    let locale: Locale | undefined;
    try {
        locale = usePrimeVue().config.locale as Locale | undefined;
    } catch {
        locale = undefined;
    }
    const [group, name] = key.includes(".") ? key.split(".") : [undefined, key];
    const fromLocale = () => {
        const source = group ? locale?.[group] : locale;
        const word = (source as Record<string, unknown> | undefined)?.[name!];
        return typeof word === "string" && word ? word : undefined;
    };
    return computed(() => given() ?? fromLocale() ?? fallback);
}
