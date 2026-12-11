/** How strong a `PasswordInput`'s value is: 0 empty, 1 weak, 2 medium, 3 strong. */
export type PasswordStrength = 0 | 1 | 2 | 3;

/** OpenVue Password's default tests: medium is 6 characters with two of lower case, upper case and a digit. */
export const MEDIUM_REGEX = "^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})";
/** Strong is 8 characters with lower case, upper case and a digit. */
export const STRONG_REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})";

/** The meter's level for a value, by the two tests (strong first). */
export function passwordStrength (value: string | null | undefined, medium: string | RegExp = MEDIUM_REGEX, strong: string | RegExp = STRONG_REGEX): PasswordStrength {
    if (!value) return 0;
    if (new RegExp(strong).test(value)) return 3;
    if (new RegExp(medium).test(value)) return 2;
    return 1;
}
