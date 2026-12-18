/**
 * A hue (0–359) for a name, the same every time and everywhere: a person's avatar, a company's
 * monogram. FNV-1a over the text's characters, so names that differ by one letter still land far
 * apart on the wheel. Key it by what does not change (a person's name or id, a company's).
 */
export function hueOf (text: string): number {
    let hash = 0x811c9dc5;
    for (const char of text) {
        hash ^= char.codePointAt(0)!;
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0) % 360;
}

/** A name's initials: the first letter of its first word and of its last, upper case; `?` without one. */
export function initialsOf (name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "?";
    const first = [...words[0]!][0]!;
    const last = words.length > 1 ? [...words[words.length - 1]!][0]! : "";
    return (first + last).toLocaleUpperCase();
}

/**
 * A thing's or a person's identity as a solid colour, for a mark with no text on it (a project's
 * dot in a table, a bar in a chart, a chip's dot): its hue (`hueOf`, or a number) at the theme's
 * `--identity-l` and `--identity-c` (theme.css), at least 3:1 on the card at every hue in both
 * themes. The same hue as its Avatar's or Monogram's tint, so a thing keeps one colour.
 */
export function identityColor (key: string | number): string {
    const hue = typeof key === "number" ? key : hueOf(key);
    return `oklch(var(--identity-l) var(--identity-c) ${hue})`;
}
