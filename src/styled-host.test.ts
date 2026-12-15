import { flushPromises, config as testConfig, mount } from "@vue/test-utils";
import OpenVue from "openvue/config";
import { defineComponent, h, nextTick } from "vue";
import { beforeAll, describe, expect, it } from "vitest";
import { Alert, AlertDescription, AlertTitle } from "./components/alert";
import { Badge } from "./components/badge";
import { Breadcrumb } from "./components/breadcrumb";
import { Button } from "./components/button";
import { Callout } from "./components/callout";
import { Checkbox } from "./components/checkbox";
import { Combobox } from "./components/combobox";
import { Command } from "./components/command";
import { DatePicker } from "./components/date-picker";
import { ConfirmHost, useConfirm } from "./components/confirm";
import { Dialog, DialogContent, DialogTitle } from "./components/dialog";
import { DropdownMenu } from "./components/dropdown-menu";
import { FileUpload } from "./components/file-upload";
import { Input } from "./components/input";
import { MultiSelect } from "./components/multi-select";
import { NumberInput } from "./components/number-input";
import { PasswordInput } from "./components/password-input";
import { Popover, PopoverContent, PopoverTrigger } from "./components/popover";
import { SegmentedControl } from "./components/segmented-control";
import { Select } from "./components/select";
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from "./components/sheet";
import { Skeleton } from "./components/skeleton";
import { Switch } from "./components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/tabs";
import { Textarea } from "./components/textarea";
import { ThemeToggle } from "./components/theme-toggle";

// An app may run OpenVue *styled* (a preset, `unstyled: false`) while it moves onto the kit, one
// screen at a time. Every wrapper therefore asks OpenVue for its unstyled mode itself: rendered in
// a styled app, it must carry none of OpenVue's own classes (`p-button`, `p-component`, …), which
// the app's preset would paint over ours.

/** OpenVue's classes: `p-` and a word, not Tailwind's padding (`p-4`, `p-px`, `p-(--x)`, `p-[3px]`). */
const OPENVUE_CLASS = /^p-(?!px$)[a-z][a-z-]*$/;
/**
 * The focus trap's two sentinels (a dialog's first and last stop) carry these in every mode, the
 * kit's own unstyled one included. A styled app hides them, which is what they are for.
 */
const SENTINELS = new Set(["p-hidden-accessible", "p-hidden-focusable"]);
const openVueClasses = () =>
    [...document.querySelectorAll<HTMLElement>("[class]")].flatMap(el => [...el.classList].filter(c => OPENVUE_CLASS.test(c) && !SENTINELS.has(c)));

beforeAll(() => {
    // This file's host is styled: test/setup.ts's unstyled OpenVue is swapped for a styled one.
    testConfig.global.plugins = testConfig.global.plugins.filter(p => (Array.isArray(p) ? p[0] : p) !== OpenVue);
    testConfig.global.plugins.push([OpenVue, { unstyled: false, ripple: false }]);
});

/** A host with a question already asked, as an app's code would ask it. */
const AskedConfirm = defineComponent(() => {
    void useConfirm()({ title: "Delete?", description: "Gone for good.", confirmLabel: "Delete", destructive: true });
    return () => h(ConfirmHost, { cancelLabel: "Cancel" });
});

async function render (node: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
    mount(defineComponent(() => node), { attachTo: document.body });
    await flushPromises();
    await nextTick();
}

describe("in an app that runs OpenVue styled", () => {
    it("the host really is styled: a bare OpenVue component carries its classes", async () => {
        const { default: OvButton } = await import("openvue/button");
        await render(() => h(OvButton, { label: "Bare" }));
        expect(openVueClasses()).toContain("p-button");
    });

    const cases: Record<string, () => ReturnType<typeof h> | ReturnType<typeof h>[]> = {
        Alert: () => h(Alert, null, () => [h(AlertTitle, null, () => "Title"), h(AlertDescription, null, () => "Body")]),
        Badge: () => h(Badge, null, () => "3"),
        Breadcrumb: () => h(Breadcrumb, { items: [{ label: "Servers", href: "/s" }, { label: "srv-01" }] }),
        Button: () => h(Button, null, () => "Save"),
        Callout: () => h(Callout, null, () => "Note"),
        Checkbox: () => h(Checkbox, { modelValue: true }),
        Combobox: () => h(Combobox, { options: [{ value: "a", label: "srv-01" }], modelValue: "a", clearable: true }),
        Command: () => h(Command, { groups: [{ heading: "Servers", options: [{ value: "a", label: "srv-01", select: () => {} }] }] }),
        DatePicker: () => h(DatePicker, { modelValue: new Date(2026, 11, 9), showButtonBar: true }),
        DatePickerInline: () => h(DatePicker, { inline: true, showButtonBar: true, selectionMode: "range", modelValue: [new Date(2026, 11, 7), new Date(2026, 11, 9)] }),
        DatePickerTime: () => h(DatePicker, { inline: true, timeOnly: true, modelValue: new Date(2026, 11, 9, 8, 30) }),
        Confirm: () => h(AskedConfirm),
        Dialog: () => h(Dialog, { open: true }, () => h(DialogContent, null, () => h(DialogTitle, null, () => "Dialog"))),
        DropdownMenu: () => h(DropdownMenu, { items: [{ label: "Open" }] }, () => h(Button, null, () => "More")),
        FileUpload: () => h(FileUpload, { label: "Upload" }),
        FileUploadDropzone: () => h(FileUpload, { variant: "dropzone", loading: true, error: "Too big" }),
        Input: () => h(Input, { modelValue: "x" }),
        MultiSelect: () => h(MultiSelect, { options: [{ value: "a", label: "srv-01" }, { value: "b", label: "srv-02" }], modelValue: ["a"], clearable: true, filter: true }),
        NumberInput: () => [h(NumberInput, { modelValue: 3, showButtons: true }), h(NumberInput, { modelValue: 3, showButtons: true, buttonLayout: "stacked" })],
        PasswordInput: () => h(PasswordInput, { modelValue: "x", feedback: true }),
        Popover: () => h(Popover, { open: true }, () => [h(PopoverTrigger, null, () => "Open"), h(PopoverContent, null, () => "Body")]),
        SegmentedControl: () => h(SegmentedControl, { options: [{ value: "a", label: "Week" }, { value: "b", label: "Month" }], modelValue: "a" }),
        Select: () => h(Select, { options: [{ value: "a", label: "A" }], modelValue: "a" }),
        Sheet: () => h(Sheet, { open: true }, () => h(SheetContent, null, () => h(SheetTitle, null, () => "Sheet"))),
        SheetBottom: () => h(Sheet, { open: true }, () => h(SheetContent, { side: "bottom" }, () => [
            h(SheetHeader, null, () => h(SheetTitle, null, () => "Sheet")),
            h(SheetBody, null, () => "Body"),
        ])),
        Skeleton: () => h(Skeleton, { class: "h-4" }),
        Switch: () => h(Switch, { modelValue: true }),
        Tabs: () => h(Tabs, { defaultValue: "a" }, () => [
            h(TabsList, null, () => h(TabsTrigger, { value: "a" }, () => "A")),
            h(TabsContent, { value: "a" }, () => "Panel"),
        ]),
        Textarea: () => h(Textarea, { modelValue: "x" }),
        ThemeToggle: () => h(ThemeToggle),
    };

    for (const [name, node] of Object.entries(cases)) {
        it(`${name} renders none of OpenVue's classes`, async () => {
            await render(node);
            expect(document.body.innerHTML).not.toBe("");
            expect(openVueClasses()).toEqual([]);
        });
    }
});
