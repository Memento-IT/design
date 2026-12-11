import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class lists, the later Tailwind utility winning a conflict (shadcn-vue's `cn`). */
export function cn (...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

/**
 * On a coarse pointer (a finger) every interactive primitive gets a 44px hit area, even when it
 * is drawn smaller: an invisible `::after` centred on it (T3 Code's `pointer-coarse:after:min-h-11`).
 * The element itself must be `relative` (included).
 */
export const touchTarget =
    'relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-[""]';
