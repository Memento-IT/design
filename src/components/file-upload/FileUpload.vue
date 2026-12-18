<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { FileUploadRejection } from "./validate";
import { LoaderCircle, Upload } from "lucide-vue-next";
import { computed, ref, useAttrs, useId, useSlots, useTemplateRef } from "vue";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { Button } from "../button";
import { sortFiles } from "./validate";

/*
 * Picks files and hands them to the app (`@select`); it never uploads. A hidden native
 * `<input type="file">` behind the kit's Button, or behind a dashed drop zone that also takes a
 * drop. OpenVue's FileUpload is not used: its basic mode opens on `mouseup` (Space does nothing),
 * takes no drop, reports a refusal only as a formatted English sentence in its own Message, and its
 * hidden input is hidden by styled-mode CSS only. The checks it would give (`accept`, a size limit)
 * are a few lines here, and come back as data (`@reject`) the app words itself.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    variant?: "button" | "dropzone"
    /** What the picker takes: MIME types, families (`image/*`) or extensions (`.pdf`), as `<input accept>`. */
    accept?: string
    multiple?: boolean
    /** The largest file taken, in bytes; a bigger one comes back in `@reject`. */
    maxFileSize?: number
    disabled?: boolean
    /** The app is uploading what was picked: a spinner, and no second pick. */
    loading?: boolean
    /** The button's words (`variant="button"`); by default the locale's `memento.fileUpload.choose`, else "Choose a file". */
    label?: string
    /** The drop zone's first line; by default the locale's `memento.fileUpload.drop`, else "Drop a file here, or choose one". */
    title?: string
    /** The drop zone's second line: what it takes. */
    hint?: string
    /** A refusal or an upload's failure, in red under it; it marks the control invalid. */
    error?: string
    invalid?: boolean
    size?: "sm" | "default"
    /** On the focusable button, so a `<Label for>` names it. */
    id?: string
    class?: HTMLAttributes["class"]
}>(), {
    variant: "button",
    size: "default",
});

const labelText = useLocaleWord(() => props.label, "memento.fileUpload.choose", "Choose a file");
const titleText = useLocaleWord(() => props.title, "memento.fileUpload.drop", "Drop a file here, or choose one");

const emit = defineEmits<{
    /** The files taken, never empty. */
    select: [files: File[]]
    /** The files refused, and why: `type` (not in `accept`), `size` (over `maxFileSize`), `count` (several for one). */
    reject: [rejections: FileUploadRejection[]]
}>();

const slots = useSlots();
const attrs = useAttrs();
const input = useTemplateRef<HTMLInputElement>("input");
const uid = useId();
const ids = { error: `${uid}-error` };

const blocked = computed(() => props.disabled || props.loading);
const hasError = computed(() => !!props.error || !!slots["error"]);
const isInvalid = computed(() => props.invalid || hasError.value);
const dragging = ref(false);
let depth = 0;

// ARIA and test ids on the button, the rest (a `name`, a listener) on the root.
const onControl = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-") || key.startsWith("data-"))));
const onRoot = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !(key in onControl.value) && key !== "class")));
// The zone's name is its text, title and hint (WCAG 2.5.3: what it shows is what it is called);
// the red line describes it.
const describedBy = computed(() => [onControl.value["aria-describedby"], hasError.value ? ids.error : undefined].filter(Boolean).join(" ") || undefined);

function choose () {
    if (blocked.value) return;
    input.value?.click();
}

function take (files: File[]) {
    if (files.length === 0) return;
    const { accepted, rejected } = sortFiles(files, props);
    if (rejected.length) emit("reject", rejected);
    if (accepted.length) emit("select", accepted);
}

function onChange () {
    const el = input.value;
    if (!el) return;
    const files = [...(el.files ?? [])];
    // The same file picked again must fire `change` again.
    el.value = "";
    take(files);
}

function onKeydown (event: KeyboardEvent) {
    // A disabled-looking zone keeps its focus (aria-disabled), so its keys are refused here.
    if (blocked.value && (event.key === "Enter" || event.key === " ")) event.preventDefault();
}

const carriesFiles = (event: DragEvent) => [...(event.dataTransfer?.types ?? [])].includes("Files");

function onDragEnter (event: DragEvent) {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    depth++;
    dragging.value = !blocked.value;
}

function onDragOver (event: DragEvent) {
    if (!carriesFiles(event)) return;
    // Always taken, so a drop on a blocked zone does not open the file in the tab.
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = blocked.value ? "none" : "copy";
}

function onDragLeave () {
    depth = Math.max(0, depth - 1);
    if (depth === 0) dragging.value = false;
}

function onDrop (event: DragEvent) {
    event.preventDefault();
    depth = 0;
    dragging.value = false;
    if (blocked.value) return;
    take([...(event.dataTransfer?.files ?? [])]);
}

const ZONE = "relative flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-card px-6 py-8 text-center outline-none transition-[color,background-color,border-color,box-shadow] dark:bg-input/30 hover:bg-accent dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-disabled:cursor-not-allowed aria-disabled:hover:bg-card dark:aria-disabled:hover:bg-input/30 data-[dragging]:border-solid data-[dragging]:border-ring data-[dragging]:bg-accent data-[dragging]:ring-3 data-[dragging]:ring-ring/30 pointer-coarse:min-h-11";
</script>

<template>
  <div
    v-bind="onRoot"
    :class="cn(
      variant === 'dropzone' ? 'flex w-full flex-col gap-2' : 'inline-flex flex-col items-start gap-2',
      props.class,
    )"
    data-slot="file-upload"
    :data-variant="variant"
  >
    <Button
      v-if="variant === 'button'"
      :id="id"
      v-bind="onControl"
      :aria-describedby="describedBy"
      :aria-invalid="isInvalid || undefined"
      data-slot="file-upload-trigger"
      :disabled="disabled"
      :loading="loading"
      :size="size"
      variant="outline"
      @click="choose"
    >
      <Upload
        v-if="!loading"
        aria-hidden="true"
      />
      {{ labelText }}
    </Button>

    <button
      v-else
      :id="id"
      v-bind="onControl"
      :aria-busy="loading || undefined"
      :aria-describedby="describedBy"
      :aria-disabled="blocked || undefined"
      :aria-invalid="isInvalid || undefined"
      :class="ZONE"
      :data-dragging="dragging || undefined"
      data-slot="file-upload-dropzone"
      type="button"
      @click="choose"
      @dragenter="onDragEnter"
      @dragleave="onDragLeave"
      @dragover="onDragOver"
      @drop="onDrop"
      @keydown="onKeydown"
    >
      <span
        aria-hidden="true"
        class="grid size-10 place-items-center rounded-full bg-secondary text-muted-foreground [&_svg]:size-5"
        :class="disabled && 'opacity-50'"
      >
        <LoaderCircle
          v-if="loading"
          class="animate-spin"
          data-testid="file-upload-spinner"
        />
        <slot
          v-else
          name="icon"
        >
          <Upload />
        </slot>
      </span>
      <span
        class="text-sm font-medium text-foreground"
        :class="disabled && 'opacity-50'"
      >
        <slot name="title">{{ titleText }}</slot>
      </span>
      <span
        v-if="hint || $slots.hint"
        class="text-xs text-muted-foreground"
        :class="disabled && 'opacity-50'"
      >
        <slot name="hint">{{ hint }}</slot>
      </span>
    </button>

    <p
      v-if="hasError"
      :id="ids.error"
      class="m-0 text-xs text-destructive-foreground"
      data-slot="file-upload-error"
    >
      <slot name="error">{{ error }}</slot>
    </p>

    <input
      ref="input"
      :accept="accept"
      :disabled="blocked"
      hidden
      :multiple="multiple"
      type="file"
      @change="onChange"
    >
  </div>
</template>
