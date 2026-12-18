// The words a component shows by itself (a ✕'s name, a clear button's) come from the app: a prop
// when the caller passes one, else the app's OpenVue locale (`app.use(OpenVue, { locale })`), which
// an app sets once for its language, else English.
import { usePrimeVue } from "openvue/config";
import { computed, toValue, watchEffect, type ComputedRef, type MaybeRefOrGetter } from "vue";

type Locale = Record<string, unknown> & { aria?: Record<string, unknown> };

/**
 * A word from the app's OpenVue locale, by its path there, unless the caller gave one. OpenVue's
 * own keys (`"aria.close"`, `"clear"`, `"emptySearchMessage"`) where it has the word; the kit's
 * other words under `memento` (`"memento.status.running"`, `"memento.theme.dark"`), which an app
 * adds to the same locale object (docs: Foundations, Words). Call it in `setup`. It follows the
 * locale when the app replaces it (a change of language); `key` and `fallback` may be getters (a
 * status dot's word follows its status).
 */
export function useLocaleWord (given: () => string | undefined, key: MaybeRefOrGetter<string>, fallback: MaybeRefOrGetter<string>): ComputedRef<string> {
    let config: { locale?: Locale } | undefined;
    try {
        config = usePrimeVue().config as { locale?: Locale };
    } catch {
        config = undefined;
    }
    const fromLocale = () => {
        let at: unknown = config?.locale;
        for (const part of toValue(key).split(".")) at = (at as Record<string, unknown> | undefined)?.[part];
        return typeof at === "string" && at ? at : undefined;
    };
    return computed(() => given() ?? fromLocale() ?? toValue(fallback));
}

/**
 * A word with `{0}`, `{1}` … filled in (OpenVue's own placeholders: `"{0} selected"`).
 */
export function fillWord (word: string, ...values: (string | number)[]): string {
    return word.replace(/\{(\d+)\}/g, (all, i: string) => String(values[Number(i)] ?? all));
}

/** The calendar's words and week, in OpenVue's locale shape (its arrays start on Sunday). */
export interface CalendarLocale {
    /** 0 Sunday, 1 Monday … 6 Saturday. */
    firstDayOfWeek: number
    dayNames: string[]
    dayNamesShort: string[]
    /** The day headers over the grid: two letters. */
    dayNamesMin: string[]
    monthNames: string[]
    monthNamesShort: string[]
    /** OpenVue's format for a typed date (`dd.mm.yy` for `nb`). */
    dateFormat: string
}

// Where the week starts on a Sunday or a Saturday (CLDR), for a browser without `Intl.Locale`'s week
// info. Everywhere else it starts on a Monday.
const SUNDAY_FIRST = new Set("AG AS BD BR BS BT BW BZ CA CN CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(" "));
const SATURDAY_FIRST = new Set("AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "));

function firstDayOfWeek (locale: Intl.Locale): number {
    const withWeek = locale as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const first = withWeek.getWeekInfo?.().firstDay ?? withWeek.weekInfo?.firstDay;
    if (first) return first % 7;
    const region = locale.maximize().region ?? "";
    return SUNDAY_FIRST.has(region) ? 0 : SATURDAY_FIRST.has(region) ? 6 : 1;
}

/**
 * The calendar's month and day names, its first day of the week and its date format for a
 * language (a BCP-47 tag: `nb`, `en-GB`, `fr`), from the browser's `Intl`, in OpenVue's locale
 * shape. Hand it to OpenVue once (`app.use(OpenVue, { locale: { ...calendarLocale("nb"), … } })`),
 * or follow the app's language with `useCalendarLocale`.
 */
export function calendarLocale (tag: string): CalendarLocale {
    const names = (options: Intl.DateTimeFormatOptions, dates: Date[]) => {
        const format = new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" });
        return dates.map(date => format.format(date));
    };
    // 1 January 2023 was a Sunday.
    const days = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2023, 0, 1 + i)));
    const months = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2023, i, 1)));
    const dayNamesShort = names({ weekday: "short" }, days);
    const narrow = names({ weekday: "narrow" }, days);
    const dateFormat = new Intl.DateTimeFormat(tag, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
        .formatToParts(new Date(Date.UTC(2023, 11, 31)))
        // Bidi marks around the separators (Arabic, Hebrew) are not typed.
        .map(part => ({ day: "dd", month: "mm", year: "yy", literal: part.value.replace(/[\u200E\u200F\u061C]/g, "") })[part.type as "day" | "month" | "year" | "literal"] ?? "")
        .join("");
    return {
        firstDayOfWeek: firstDayOfWeek(new Intl.Locale(tag)),
        dayNames: names({ weekday: "long" }, days),
        dayNamesShort,
        // Two letters in an alphabet (ma, ti, on), the narrow name in another script (日, ح).
        dayNamesMin: dayNamesShort.map((name, i) => (/^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(name) ? name.replace(/\.$/, "").slice(0, 2) : narrow[i]!)),
        monthNames: names({ month: "long" }, months),
        monthNamesShort: names({ month: "short" }, months),
        dateFormat,
    };
}

/**
 * Keeps OpenVue's calendar words (every `DatePicker`'s month and day names, first day of the week
 * and date format) in the app's language: call it once in the app's root component with the
 * language's tag, or a ref or getter of it, and it follows. OpenVue's locale is the app's, one
 * language at a time. The other words (Today, Clear, the ARIA labels) are the app's to give.
 */
export function useCalendarLocale (tag: MaybeRefOrGetter<string>): void {
    const config = usePrimeVue().config as { locale?: Locale };
    watchEffect(() => {
        config.locale = { ...config.locale, ...calendarLocale(toValue(tag)) };
    });
}
