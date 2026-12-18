import { describe, expect, it } from "vitest";
import { keyboardInset } from "../src/lib/keyboard-inset";

describe("keyboardInset", () => {
    it("is the part of the layout viewport the keyboard covers, and none under a pixel", () => {
        expect(keyboardInset(800, { height: 500, offsetTop: 0 })).toBe(300);
        expect(keyboardInset(800, { height: 500, offsetTop: 40 })).toBe(260);
        expect(keyboardInset(800, { height: 799.6, offsetTop: 0 })).toBe(0);
        expect(keyboardInset(800, { height: 820, offsetTop: 0 })).toBe(0);
    });
});
