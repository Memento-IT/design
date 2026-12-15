import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import { acceptsFile, FileUpload } from ".";

// What the kit adds to a native file input: the checks (`accept`, `maxFileSize`, one file), a drop
// on the zone, and no pick while disabled or uploading. The picker itself is the browser's.

const png = (name = "logo.png", size = 1000) => new File([new Uint8Array(size)], name, { type: "image/png" });
const pdf = () => new File(["%PDF"], "invoice.pdf", { type: "application/pdf" });

function mountUpload (props: Record<string, unknown> = {}) {
    return mount(FileUpload, { props, attachTo: document.body });
}

/** What the browser's picker would do: set the files and fire `change`. */
async function pick (wrapper: ReturnType<typeof mountUpload>, files: File[]) {
    const input = wrapper.find<HTMLInputElement>('input[type="file"]').element;
    Object.defineProperty(input, "files", { configurable: true, value: files });
    input.dispatchEvent(new Event("change"));
    await nextTick();
}

function dragEvent (type: string, files: File[]) {
    const event = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(event, "dataTransfer", { value: { files, types: ["Files"], dropEffect: "none" } });
    return event;
}

describe("FileUpload", () => {
    it("opens the picker from its button and hands over the picked files", async () => {
        const wrapper = mountUpload({ accept: "image/*", label: "Upload a logo" });
        const input = wrapper.find<HTMLInputElement>('input[type="file"]').element;
        const click = vi.spyOn(input, "click");
        const button = wrapper.find("button");
        expect(button.text()).toBe("Upload a logo");
        expect(input.accept).toBe("image/*");
        expect(input.hidden).toBe(true);

        await button.trigger("click");
        expect(click).toHaveBeenCalledOnce();

        const file = png();
        await pick(wrapper, [file]);
        expect(wrapper.emitted("select")).toEqual([[[file]]]);
        expect(wrapper.emitted("reject")).toBeUndefined();
        // Cleared, so picking the same file again fires `change` again.
        expect(input.value).toBe("");
    });

    it("refuses a file of the wrong type or over the size, with the reason, and keeps the rest", async () => {
        const wrapper = mountUpload({ accept: "image/*,.pdf", maxFileSize: 2000, multiple: true });
        const ok = png();
        const big = png("photo.png", 5000);
        const doc = pdf();
        const zip = new File(["x"], "backup.zip", { type: "application/zip" });
        await pick(wrapper, [ok, big, doc, zip]);
        expect(wrapper.emitted("select")).toEqual([[[ok, doc]]]);
        expect(wrapper.emitted("reject")).toEqual([[[{ file: big, reason: "size" }, { file: zip, reason: "type" }]]]);
    });

    it("refuses several files dropped where one is asked for", async () => {
        const wrapper = mountUpload({ variant: "dropzone" });
        const files = [png("a.png"), png("b.png")];
        wrapper.find("button").element.dispatchEvent(dragEvent("drop", files));
        await nextTick();
        expect(wrapper.emitted("select")).toBeUndefined();
        expect(wrapper.emitted("reject")).toEqual([[files.map(file => ({ file, reason: "count" }))]]);
    });

    it("matches accept as the picker does: a family, a type, an extension", () => {
        expect(acceptsFile(png(), "image/*")).toBe(true);
        expect(acceptsFile(png(), "application/pdf, .PNG")).toBe(true);
        expect(acceptsFile(pdf(), "image/*")).toBe(false);
        expect(acceptsFile(pdf(), "")).toBe(true);
        expect(acceptsFile(pdf(), undefined)).toBe(true);
    });

    for (const state of ["disabled", "loading"] as const) {
        it(`does not pick while ${state}`, async () => {
            const wrapper = mountUpload({ [state]: true });
            const input = wrapper.find<HTMLInputElement>('input[type="file"]').element;
            const click = vi.spyOn(input, "click");
            const button = wrapper.find("button");
            if (state === "disabled") expect(button.attributes("disabled")).toBeDefined();
            if (state === "loading") {
                // Busy, not native `disabled`: the button keeps its focus while the files go.
                expect(button.attributes("disabled")).toBeUndefined();
                expect(button.attributes("aria-disabled")).toBe("true");
                expect(button.attributes("aria-busy")).toBe("true");
                expect(wrapper.find('[data-testid="button-spinner"]').exists()).toBe(true);
            }
            await button.trigger("click");
            expect(click).not.toHaveBeenCalled();
            expect(input.disabled).toBe(true);
        });

        it(`the drop zone takes no click, key or drop while ${state}, and keeps its focus`, async () => {
            const wrapper = mountUpload({ variant: "dropzone", [state]: true });
            const input = wrapper.find<HTMLInputElement>('input[type="file"]').element;
            const click = vi.spyOn(input, "click");
            const zone = wrapper.find("button");
            expect(zone.attributes("disabled")).toBeUndefined();
            expect(zone.attributes("aria-disabled")).toBe("true");
            if (state === "loading") expect(wrapper.find('[data-testid="file-upload-spinner"]').exists()).toBe(true);

            await zone.trigger("click");
            const key = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
            zone.element.dispatchEvent(key);
            expect(key.defaultPrevented).toBe(true);
            const drop = dragEvent("drop", [png()]);
            zone.element.dispatchEvent(drop);
            await nextTick();
            expect(drop.defaultPrevented).toBe(true);
            expect(click).not.toHaveBeenCalled();
            expect(wrapper.emitted("select")).toBeUndefined();
        });
    }

    it("the drop zone lights up while a file is over it and takes the drop", async () => {
        const wrapper = mountUpload({ variant: "dropzone", accept: "image/*", title: "Drop the logo here", hint: "PNG or SVG, up to 1 MB" });
        const zone = wrapper.find("button");
        expect(zone.attributes("type")).toBe("button");
        // Named by what it shows: its title and its hint.
        expect(zone.text()).toBe("Drop the logo herePNG or SVG, up to 1 MB");
        expect(zone.attributes("aria-describedby")).toBeUndefined();

        const file = png();
        zone.element.dispatchEvent(dragEvent("dragenter", [file]));
        const over = dragEvent("dragover", [file]);
        zone.element.dispatchEvent(over);
        await nextTick();
        expect(over.defaultPrevented).toBe(true);
        expect(zone.attributes("data-dragging")).toBe("true");

        // Into a child and out of it: still over the zone.
        zone.element.dispatchEvent(dragEvent("dragenter", [file]));
        zone.element.dispatchEvent(dragEvent("dragleave", [file]));
        await nextTick();
        expect(zone.attributes("data-dragging")).toBe("true");

        zone.element.dispatchEvent(dragEvent("drop", [file]));
        await nextTick();
        expect(zone.attributes("data-dragging")).toBeUndefined();
        expect(wrapper.emitted("select")).toEqual([[[file]]]);
    });

    it("opens the picker from the drop zone, and shows an error in red that describes it", async () => {
        const wrapper = mountUpload({ variant: "dropzone", id: "logo", error: "logo.tiff is not an image this page takes." });
        const input = wrapper.find<HTMLInputElement>('input[type="file"]').element;
        const click = vi.spyOn(input, "click");
        const zone = wrapper.find("button");
        expect(zone.attributes("id")).toBe("logo");
        expect(zone.attributes("aria-invalid")).toBe("true");
        const error = wrapper.find('[data-slot="file-upload-error"]');
        expect(error.text()).toBe("logo.tiff is not an image this page takes.");
        expect(zone.attributes("aria-describedby")).toBe(error.attributes("id"));
        await zone.trigger("click");
        expect(click).toHaveBeenCalledOnce();
    });

    it("puts ARIA on the button and the rest on the root", () => {
        const wrapper = mountUpload({ "aria-label": "Profile photo", "data-testid": "photo" });
        const button = wrapper.find("button");
        expect(button.attributes("aria-label")).toBe("Profile photo");
        expect(button.attributes("data-testid")).toBe("photo");
        expect(wrapper.find('[data-slot="file-upload"]').attributes("aria-label")).toBeUndefined();
    });
});
