/**
 * reka's pointer-transit area (TooltipContentHoverable), so a tooltip is hoverable (WCAG 2.2 SC
 * 1.4.13): leaving the trigger towards the tooltip, or the tooltip back towards the trigger, the
 * pointer may cross the gap between them; anywhere else and the tooltip closes at once.
 *
 * The area is the convex hull of the exit point (widened by a few px across the way out) and the
 * rectangle the pointer heads for.
 */
export interface Point {
    x: number
    y: number
}
export type Polygon = Point[];

/** Half the width of the way out at the exit point, px. */
const PAD = 5;

/** The rectangle's side nearest the point: the side the pointer left by. */
function exitSide (p: Point, r: DOMRect): "top" | "right" | "bottom" | "left" {
    const d = { top: Math.abs(r.top - p.y), bottom: Math.abs(r.bottom - p.y), right: Math.abs(r.right - p.x), left: Math.abs(r.left - p.x) };
    const min = Math.min(d.top, d.right, d.bottom, d.left);
    return min === d.left ? "left" : min === d.right ? "right" : min === d.top ? "top" : "bottom";
}

function paddedExit (p: Point, side: ReturnType<typeof exitSide>): Point[] {
    switch (side) {
        case "top":
            return [{ x: p.x - PAD, y: p.y + PAD }, { x: p.x + PAD, y: p.y + PAD }];
        case "bottom":
            return [{ x: p.x - PAD, y: p.y - PAD }, { x: p.x + PAD, y: p.y - PAD }];
        case "left":
            return [{ x: p.x + PAD, y: p.y - PAD }, { x: p.x + PAD, y: p.y + PAD }];
        case "right":
            return [{ x: p.x - PAD, y: p.y - PAD }, { x: p.x - PAD, y: p.y + PAD }];
    }
}

function corners (r: DOMRect): Point[] {
    return [{ x: r.left, y: r.top }, { x: r.right, y: r.top }, { x: r.right, y: r.bottom }, { x: r.left, y: r.bottom }];
}

/** Andrew's monotone chain. */
function hull (points: Point[]): Polygon {
    const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
    if (sorted.length <= 2) return sorted;
    const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const half = (pts: Point[]) => {
        const out: Point[] = [];
        for (const p of pts) {
            while (out.length >= 2 && cross(out[out.length - 2]!, out[out.length - 1]!, p) <= 0) out.pop();
            out.push(p);
        }
        out.pop();
        return out;
    };
    return [...half(sorted), ...half([...sorted].reverse())];
}

/** The area the pointer may cross from `from` (which it just left at `exit`) to `to`. */
export function graceArea (exit: Point, from: DOMRect, to: DOMRect): Polygon {
    return hull([...paddedExit(exit, exitSide(exit, from)), ...corners(to)]);
}

/** Ray casting. */
export function inPolygon (p: Point, polygon: Polygon): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i]!;
        const b = polygon[j]!;
        if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
}
