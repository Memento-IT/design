/** One place in the row of pages: a page's number, or a gap (`…`) standing for the pages left out. */
export type PaginationItem = { type: "page"; page: number } | { type: "gap"; key: "start" | "end" };

const pages = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/**
 * The row of pages for `page` of `count`: the first and the last, the current with `siblings`
 * on each side, and a gap where pages are left out. The row keeps one length while the current
 * page moves (`2 × siblings + 5` places once there are that many pages), so the buttons under the
 * pointer do not jump; a gap stands for two pages or more, never for one (that one is shown).
 */
export function paginationItems (page: number, count: number, siblings = 1): PaginationItem[] {
    const total = Math.max(1, Math.floor(count));
    const current = Math.min(Math.max(1, Math.floor(page)), total);
    const around = Math.max(0, Math.floor(siblings));
    const start = Math.max(Math.min(current - around, total - around * 2 - 2), 3);
    const end = Math.min(Math.max(current + around, around * 2 + 3), total - 2);

    const items: PaginationItem[] = [{ type: "page", page: 1 }];
    if (start > 3) items.push({ type: "gap", key: "start" });
    else if (total > 2) items.push({ type: "page", page: 2 });
    for (const p of pages(start, end)) items.push({ type: "page", page: p });
    if (end < total - 2) items.push({ type: "gap", key: "end" });
    else if (total - 1 > 2) items.push({ type: "page", page: total - 1 });
    if (total > 1) items.push({ type: "page", page: total });
    return items;
}
